import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';
import { AccountingPostingService } from '../../../accounting/application/services/accounting-posting.service';
import { AccountDeterminationService } from '../../../customizing/application/services/account-determination.service';
import { calculatePayroll } from '../../domain/payroll-calculator';
import {
  CreatePayrollRunDto,
  ProcessPayrollRunDto,
  PostPayrollRunDto,
  PayrollEntryOverrideDto,
} from '../dtos/payroll.dto';

@Injectable()
export class PayrollRunCommand {
  private readonly logger = new Logger(PayrollRunCommand.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly posting: AccountingPostingService,
    private readonly accountDetermination: AccountDeterminationService,
  ) {}

  async create(
    dto: CreatePayrollRunDto,
    userId: string,
    userName: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const existing = await tx.payrollRun.findFirst({
        where: { companyId: dto.companyId, year: dto.year, month: dto.month },
      });
      if (existing) {
        throw new BadRequestException(
          `Ya existe un proceso de remuneraciones para ${dto.year}/${String(dto.month).padStart(2, '0')}`,
        );
      }

      const monthName = new Date(dto.year, dto.month - 1).toLocaleString(
        'es-CL',
        { month: 'long', year: 'numeric' },
      );

      return tx.payrollRun.create({
        data: {
          companyId: dto.companyId,
          year: dto.year,
          month: dto.month,
          name: `Remuneraciones ${monthName}`,
          status: 'DRAFT',
          uf: dto.uf,
          utm: dto.utm,
          imm: dto.imm,
          createdBy: userId,
          createdByName: userName,
        },
      });
    }, schemaName);
  }

  async process(
    runId: string,
    dto: ProcessPayrollRunDto,
    userId: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const run = await tx.payrollRun.findFirst({
        where: { id: runId, companyId: dto.companyId },
      });
      if (!run) throw new NotFoundException('Proceso no encontrado');
      if (run.status !== 'DRAFT') {
        throw new BadRequestException(
          `Solo se puede procesar un run en estado DRAFT (actual: ${run.status})`,
        );
      }

      // Obtener todos los empleados activos de la empresa
      const employees = await tx.employee.findMany({
        where: { companyId: dto.companyId, status: 'ACTIVE' },
      });

      if (!employees.length) {
        throw new BadRequestException(
          'No hay empleados activos para procesar',
        );
      }

      // Mapa de overrides por empleado
      const overrideMap = new Map<string, PayrollEntryOverrideDto>(
        (dto.overrides ?? []).map((o) => [o.employeeId, o]),
      );

      // Calcular y persistir cada liquidación (eliminar si ya existe)
      await tx.payrollEntry.deleteMany({ where: { payrollRunId: runId } });

      const entries: Awaited<ReturnType<typeof tx.payrollEntry.create>>[] = [];
      for (const emp of employees) {
        const ov = overrideMap.get(emp.id);
        const result = calculatePayroll({
          employeeId: emp.id,
          contractType: emp.contractType as any,
          baseSalary: Number(emp.baseSalary),
          overtimePay: ov?.overtimePay ?? 0,
          bonusImponible: ov?.bonusImponible ?? 0,
          includeGratificacion: ov?.includeGratificacion !== false,
          imm: Number(run.imm),
          colacion: Number(emp.colacion),
          movilizacion: Number(emp.movilizacion),
          bonusNoImpon: ov?.bonusNoImpon ?? 0,
          afpRate: Number(emp.afpRate),
          healthRate: Number(emp.healthRate),
          mutualRate: Number(emp.mutualRate),
          otherDiscounts: ov?.otherDiscounts ?? 0,
          utm: Number(run.utm),
        });

        const entry = await tx.payrollEntry.create({
          data: {
            payrollRunId: runId,
            companyId: dto.companyId,
            employeeId: emp.id,
            baseSalary: result.baseSalary,
            overtimePay: result.overtimePay,
            bonusImponible: result.bonusImponible,
            gratificacion: result.gratificacion,
            totalImponible: result.totalImponible,
            colacion: result.colacion,
            movilizacion: result.movilizacion,
            bonusNoImpon: result.bonusNoImpon,
            totalHaberes: result.totalHaberes,
            afpEmployee: result.afpEmployee,
            healthEmployee: result.healthEmployee,
            cesantiaEmp: result.cesantiaEmp,
            iue: result.iue,
            otherDiscounts: result.otherDiscounts,
            netSalary: result.netSalary,
            afpEmployer: result.afpEmployer,
            mutual: result.mutual,
            cesantiaEr: result.cesantiaEr,
            totalEmployer: result.totalEmployer,
            totalCost: result.totalCost,
            costCenterId: ov?.costCenterId ?? emp.costCenterId ?? null,
            projectId: ov?.projectId ?? emp.projectId ?? null,
            notes: ov?.notes ?? null,
          },
        });
        entries.push(entry);
      }

      // Actualizar totales del run
      const totalGross = entries.reduce((s, e) => s + Number(e.totalHaberes), 0);
      const totalNet = entries.reduce((s, e) => s + Number(e.netSalary), 0);
      const totalEmployer = entries.reduce((s, e) => s + Number(e.totalEmployer), 0);

      await tx.payrollRun.update({
        where: { id: runId },
        data: {
          totalGross,
          totalNet,
          totalEmployer,
          employeeCount: entries.length,
        },
      });

      this.logger.log(
        `Run ${run.name} procesado — ${entries.length} empleados — bruto: $${totalGross.toLocaleString('es-CL')}`,
      );

      return { processed: entries.length, totalGross, totalNet, totalEmployer };
    }, schemaName);
  }

  async post(
    runId: string,
    dto: PostPayrollRunDto,
    userId: string,
    userName: string,
    ip?: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    const run = await this.prisma.runInTenantSchema(async (tx) => {
      return tx.payrollRun.findFirst({
        where: { id: runId, companyId: dto.companyId },
        include: {
          entries: {
            include: {
              employee: { select: { department: true, contractType: true } },
            },
          },
        },
      });
    }, schemaName);

    if (!run) throw new NotFoundException('Proceso no encontrado');
    if (run.status === 'POSTED') {
      throw new BadRequestException('Este proceso ya fue contabilizado');
    }
    if (!run.entries.length) {
      throw new BadRequestException(
        'El proceso no tiene liquidaciones. Ejecuta "Procesar" primero.',
      );
    }

    // ── Resolver cuentas via AccountDetermination ────────────────────
    const accounts = await this.accountDetermination.resolveMany(
      dto.companyId,
      'PAYROLL',
      [
        'SUELDOS_OBRA', 'COTIZ_OBRA', 'SUELDOS_ADM', 'COTIZ_ADM',
        'REMUN_POR_PAGAR', 'AFP_POR_PAGAR', 'SALUD_POR_PAGAR',
        'MUTUAL_POR_PAGAR', 'IUE_POR_PAGAR',
      ],
    );

    // ── Construir asiento de remuneraciones ─────────────────────────
    // Clasificamos cada empleado como "obra" o "administración"
    // según su department. Si no tiene department o es ADM/ADMIN → administración.
    const obraKeywords = ['obra', 'construccion', 'terreno', 'maestro', 'operario'];
    const isObra = (dept: string | null) =>
      dept
        ? obraKeywords.some((k) =>
            dept.toLowerCase().includes(k),
          )
        : false;

    // Acumuladores por grupo
    let sueldosObra = 0, gratObra = 0, cotizObra = 0;
    let sueldosAdm = 0, gratAdm = 0, cotizAdm = 0;
    let totalAfpEmp = 0, totalSalud = 0, totalMutual = 0;
    let totalIUE = 0, totalGratPagar = 0;
    let totalLiquido = 0;

    for (const entry of run.entries) {
      const obra = isObra((entry.employee as any).department);
      const sueldoBase =
        Number(entry.baseSalary) +
        Number(entry.overtimePay) +
        Number(entry.bonusImponible) +
        Number(entry.colacion) +
        Number(entry.movilizacion) +
        Number(entry.bonusNoImpon);

      if (obra) {
        sueldosObra += sueldoBase;
        gratObra += Number(entry.gratificacion);
        cotizObra += Number(entry.totalEmployer);
      } else {
        sueldosAdm += sueldoBase;
        gratAdm += Number(entry.gratificacion);
        cotizAdm += Number(entry.totalEmployer);
      }

      totalAfpEmp += Number(entry.afpEmployee) + Number(entry.cesantiaEmp);
      totalSalud += Number(entry.healthEmployee);
      totalMutual += Number(entry.mutual);
      totalIUE += Number(entry.iue);
      totalGratPagar += Number(entry.gratificacion);
      totalLiquido += Number(entry.netSalary);
    }

    const lines: any[] = [];

    // DEBE — Gastos remuneración
    if (sueldosObra > 0) {
      lines.push({ accountCode: accounts.SUELDOS_OBRA, debit: sueldosObra, credit: 0,
        description: 'Sueldos y haberes personal obra' });
    }
    if (cotizObra > 0) {
      lines.push({ accountCode: accounts.COTIZ_OBRA, debit: cotizObra, credit: 0,
        description: 'Cotizaciones cargo empleador — obra' });
    }
    if (sueldosAdm > 0) {
      lines.push({ accountCode: accounts.SUELDOS_ADM, debit: sueldosAdm, credit: 0,
        description: 'Sueldos y haberes personal administración' });
    }
    if (cotizAdm > 0) {
      lines.push({ accountCode: accounts.COTIZ_ADM, debit: cotizAdm, credit: 0,
        description: 'Cotizaciones cargo empleador — administración' });
    }

    // HABER — Pasivos previsionales y remuneraciones por pagar
    if (totalLiquido > 0) {
      lines.push({ accountCode: accounts.REMUN_POR_PAGAR, debit: 0, credit: totalLiquido,
        description: 'Remuneraciones líquidas por pagar' });
    }
    if (totalAfpEmp > 0) {
      lines.push({ accountCode: accounts.AFP_POR_PAGAR, debit: 0, credit: totalAfpEmp,
        description: 'AFP + cesantía empleado por enterar' });
    }
    if (totalSalud > 0) {
      lines.push({ accountCode: accounts.SALUD_POR_PAGAR, debit: 0, credit: totalSalud,
        description: 'Cotización salud empleado por enterar' });
    }
    if (totalMutual > 0) {
      lines.push({ accountCode: accounts.MUTUAL_POR_PAGAR, debit: 0, credit: totalMutual,
        description: 'Mutual de seguridad por enterar' });
    }
    if (totalIUE > 0) {
      lines.push({ accountCode: accounts.IUE_POR_PAGAR, debit: 0, credit: totalIUE,
        description: 'Impuesto Único 2da Categoría retenido' });
    }

    const entry = await this.posting.post(
      {
        companyId: dto.companyId,
        accountingDate: dto.accountingDate,
        description: `${run.name} — ${run.employeeCount} trabajadores`,
        originModule: 'PAYROLL',
        originDocumentId: runId,
        originDocumentType: 'PAYROLL_RUN',
        entryType: 'AUTOMATIC',
        lines,
      },
      userId,
      userName,
      ip,
    );

    await this.prisma.runInTenantSchema(async (tx) => {
      await tx.payrollRun.update({
        where: { id: runId },
        data: {
          status: 'POSTED',
          journalEntryId: entry.id,
          postedAt: new Date(),
          postedBy: userId,
        },
      });
    }, schemaName);

    this.logger.log(
      `${run.name} contabilizado → asiento #${entry.correlative}`,
    );

    return {
      runId,
      journalEntryId: entry.id,
      correlative: entry.correlative,
      employeeCount: run.employeeCount,
    };
  }

  async close(runId: string, companyId: string, userId: string) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const run = await tx.payrollRun.findFirst({
        where: { id: runId, companyId },
      });
      if (!run) throw new NotFoundException('Proceso no encontrado');
      if (run.status !== 'POSTED') {
        throw new BadRequestException(
          'Solo se puede cerrar un proceso contabilizado (POSTED)',
        );
      }

      return tx.payrollRun.update({
        where: { id: runId },
        data: { status: 'CLOSED', closedAt: new Date(), closedBy: userId },
      });
    }, schemaName);
  }
}
