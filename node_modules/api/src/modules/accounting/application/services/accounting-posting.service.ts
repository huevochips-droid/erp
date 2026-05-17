import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';
import { PostingLineDto } from '../dtos/posting-request.dto';
import { JournalEntryPostedEvent } from '../../domain/events/journal-entry-posted.event';

export interface PostingRequest {
  companyId: string;
  branchId?: string;
  accountingDate: string | Date;
  documentDate?: string | Date;
  description: string;
  originModule?: string;
  originDocumentId?: string;
  originDocumentType?: string;
  entryType?: string;
  lines: PostingLineDto[];
}

@Injectable()
export class AccountingPostingService {
  private readonly logger = new Logger(AccountingPostingService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventEmitter2,
  ) {}

  async post(
    request: PostingRequest,
    userId: string,
    userName: string,
    ip?: string,
  ) {
    const schemaName = TenantContext.getSchemaName();
    const accountingDate =
      request.accountingDate instanceof Date
        ? request.accountingDate
        : new Date(request.accountingDate);

    return this.prisma.runInTenantSchema(async (tx) => {
      // ── 1. Validar período contable ──────────────────────────────────────
      const period = await tx.accountingPeriod.findFirst({
        where: {
          companyId: request.companyId,
          startDate: { lte: accountingDate },
          endDate: { gte: accountingDate },
        },
      });

      if (!period) {
        throw new BadRequestException(
          `No existe período contable para la fecha ${accountingDate.toLocaleDateString('es-CL')}. Verifica que el período esté creado.`,
        );
      }
      if (period.status !== 'OPEN') {
        throw new BadRequestException(
          `El período "${period.name}" está ${period.status}. Solo se puede contabilizar en períodos ABIERTOS.`,
        );
      }

      // ── 2. Validar cuentas ───────────────────────────────────────────────
      const codes = [...new Set(request.lines.map((l) => l.accountCode))];
      const accounts = await tx.account.findMany({
        where: { companyId: request.companyId, code: { in: codes } },
      });

      const accountMap = new Map(accounts.map((a) => [a.code, a]));

      for (const line of request.lines) {
        const account = accountMap.get(line.accountCode);
        if (!account) {
          throw new NotFoundException(
            `Cuenta no encontrada: ${line.accountCode}`,
          );
        }
        if (!account.isActive) {
          throw new BadRequestException(
            `Cuenta inactiva: ${line.accountCode} — ${account.name}`,
          );
        }
        if (account.isGroup) {
          throw new BadRequestException(
            `"${line.accountCode} — ${account.name}" es una cuenta agrupadora. Solo se puede imputar a cuentas de detalle.`,
          );
        }
      }

      // ── 3. Validar partida doble (invariante central) ────────────────────
      const totalDebit = request.lines.reduce(
        (s, l) => s + (l.debit ?? 0),
        0,
      );
      const totalCredit = request.lines.reduce(
        (s, l) => s + (l.credit ?? 0),
        0,
      );

      if (Math.abs(totalDebit - totalCredit) > 0.01) {
        throw new BadRequestException(
          `Asiento DESCUADRADO — Debe: $${totalDebit.toLocaleString('es-CL')} / Haber: $${totalCredit.toLocaleString('es-CL')} — Diferencia: $${Math.abs(totalDebit - totalCredit).toLocaleString('es-CL')}`,
        );
      }
      if (totalDebit === 0) {
        throw new BadRequestException('El asiento no puede tener saldo cero');
      }

      // ── 4. Correlativo atómico ───────────────────────────────────────────
      const agg = await tx.journalEntry.aggregate({
        where: { companyId: request.companyId },
        _max: { correlative: true },
      });
      const correlative = (agg._max.correlative ?? 0) + 1;

      // ── 5. Persistir asiento ─────────────────────────────────────────────
      const entry = await tx.journalEntry.create({
        data: {
          companyId: request.companyId,
          branchId: request.branchId ?? null,
          periodId: period.id,
          correlative,
          entryType: request.entryType ?? 'AUTOMATIC',
          accountingDate,
          documentDate: request.documentDate
            ? new Date(request.documentDate)
            : null,
          description: request.description,
          status: 'POSTED',
          originModule: request.originModule ?? null,
          originDocumentId: request.originDocumentId ?? null,
          originDocumentType: request.originDocumentType ?? null,
          createdBy: userId,
          createdByName: userName,
          createdByIp: ip ?? null,
          postedAt: new Date(),
          postedBy: userId,
          lines: {
            create: request.lines.map((line, idx) => ({
              companyId: request.companyId,
              periodId: period.id,
              lineNumber: idx + 1,
              accountId: accountMap.get(line.accountCode)!.id,
              debit: line.debit ?? 0,
              credit: line.credit ?? 0,
              costCenterId: line.costCenterId ?? null,
              projectId: line.projectId ?? null,
              description: line.description ?? null,
              externalReference: line.externalReference ?? null,
            })),
          },
        },
        include: {
          lines: {
            include: { account: { select: { code: true, name: true } } },
          },
        },
      });

      this.logger.log(
        `Asiento #${correlative} posteado — ${request.companyId} — $${totalDebit.toLocaleString('es-CL')} — módulo: ${request.originModule ?? 'MANUAL'}`,
      );

      // ── 6. Emitir evento de dominio ──────────────────────────────────────
      this.events.emit(
        'accounting.journal-entry.posted',
        new JournalEntryPostedEvent(
          entry.id,
          request.companyId,
          correlative,
          request.originModule ?? null,
          request.originDocumentId ?? null,
          totalDebit,
          schemaName,
        ),
      );

      return entry;
    }, schemaName);
  }

  async reverse(
    entryId: string,
    companyId: string,
    reason: string,
    userId: string,
    userName: string,
    ip?: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      // Buscar asiento original
      const original = await tx.journalEntry.findFirst({
        where: { id: entryId, companyId },
        include: { lines: true },
      });

      if (!original) throw new NotFoundException('Asiento no encontrado');
      if (original.status !== 'POSTED') {
        throw new BadRequestException(
          'Solo se pueden reversar asientos en estado POSTED',
        );
      }
      if (original.reversedByEntryId) {
        throw new BadRequestException('Este asiento ya fue reversado');
      }

      // Período de reversión = el período abierto actual
      const today = new Date();
      const reversalPeriod = await tx.accountingPeriod.findFirst({
        where: {
          companyId,
          startDate: { lte: today },
          endDate: { gte: today },
          status: 'OPEN',
        },
      });

      if (!reversalPeriod) {
        throw new BadRequestException(
          'No hay período abierto para registrar la reversión',
        );
      }

      const agg = await tx.journalEntry.aggregate({
        where: { companyId },
        _max: { correlative: true },
      });
      const correlative = (agg._max.correlative ?? 0) + 1;

      // Crear asiento de reversión (espejo invertido)
      const reversal = await tx.journalEntry.create({
        data: {
          companyId,
          branchId: original.branchId,
          periodId: reversalPeriod.id,
          correlative,
          entryType: 'REVERSAL',
          accountingDate: today,
          description: `REVERSIÓN #${original.correlative}: ${reason}`,
          status: 'POSTED',
          reversalOfEntryId: original.id,
          originModule: original.originModule,
          originDocumentId: original.originDocumentId,
          originDocumentType: original.originDocumentType,
          createdBy: userId,
          createdByName: userName,
          createdByIp: ip ?? null,
          postedAt: new Date(),
          postedBy: userId,
          lines: {
            create: original.lines.map((line) => ({
              companyId,
              periodId: reversalPeriod.id,
              lineNumber: line.lineNumber,
              accountId: line.accountId,
              debit: Number(line.credit),   // invertir
              credit: Number(line.debit),   // invertir
              costCenterId: line.costCenterId,
              projectId: line.projectId,
              description: `Reversión: ${line.description ?? ''}`,
              externalReference: line.externalReference,
            })),
          },
        },
        include: { lines: true },
      });

      // Marcar original como reversado
      await tx.journalEntry.update({
        where: { id: original.id },
        data: { reversedByEntryId: reversal.id, status: 'REVERSED' },
      });

      this.logger.log(
        `Asiento #${original.correlative} reversado → nuevo #${correlative} — ${reason}`,
      );

      return reversal;
    }, schemaName);
  }
}
