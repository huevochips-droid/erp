import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';
import { AccountingPostingService } from '../../../accounting/application/services/accounting-posting.service';
import { AccountDeterminationService } from '../../../customizing/application/services/account-determination.service';
import { CreatePurchaseInvoiceDto } from '../dtos/purchase.dto';

@Injectable()
export class PurchaseInvoiceCommand {
  private readonly logger = new Logger(PurchaseInvoiceCommand.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly posting: AccountingPostingService,
    private readonly accountDetermination: AccountDeterminationService,
  ) {}

  async create(
    dto: CreatePurchaseInvoiceDto,
    userId: string,
    userName: string,
  ) {
    const schemaName = TenantContext.getSchemaName();
    const IVA_RATE = 0.19;

    return this.prisma.runInTenantSchema(async (tx) => {
      // Validar proveedor
      const supplier = await tx.supplier.findFirst({
        where: { id: dto.supplierId, companyId: dto.companyId },
      });
      if (!supplier) throw new NotFoundException('Proveedor no encontrado');
      if (!supplier.isActive) {
        throw new BadRequestException(
          `Proveedor "${supplier.name}" está inactivo`,
        );
      }

      // Evitar duplicado (mismo folio mismo proveedor mismo tipo)
      const existing = await tx.purchaseInvoice.findFirst({
        where: {
          companyId: dto.companyId,
          supplierId: dto.supplierId,
          documentType: dto.documentType,
          folio: dto.folio,
        },
      });
      if (existing) {
        throw new ConflictException(
          `Ya existe una ${dto.documentType} folio ${dto.folio} para este proveedor`,
        );
      }

      // Reglas por template de empresa: para template 'construccion' el campo proyecto es obligatorio
      const company = await tx.company.findUnique({ where: { id: dto.companyId }, select: { template: true } });
      if (company && company.template === 'construccion' && !dto.projectId) {
        throw new BadRequestException('Proyecto (obra) es obligatorio para esta empresa');
      }

      // Resolver cuentas de gasto de las líneas
      const codes = [...new Set(dto.lines.map((l) => l.accountCode))];
      const accounts = await tx.account.findMany({
        where: { companyId: dto.companyId, code: { in: codes }, isActive: true },
        select: { id: true, code: true, name: true, accountType: true, isGroup: true },
      });
      const accountMap = new Map(accounts.map((a) => [a.code, a]));

      for (const code of codes) {
        const acc = accountMap.get(code);
        if (!acc) throw new NotFoundException(`Cuenta no encontrada: ${code}`);
        if (acc.isGroup)
          throw new BadRequestException(`"${code}" es una cuenta agrupadora`);
      }

      // Calcular montos
      let netAmount = 0;
      let taxAmount = 0;
      let exemptAmount = 0;

      const lineData = dto.lines.map((line, idx) => {
        const qty = line.quantity ?? 1;
        const lineNet = qty * line.unitPrice;
        if (line.taxable !== false) {
          netAmount += lineNet;
        } else {
          exemptAmount += lineNet;
        }
        return {
          companyId: dto.companyId,
          lineNumber: idx + 1,
          accountId: accountMap.get(line.accountCode)!.id,
          projectId: line.projectId ?? dto.projectId ?? null,
          description: line.description,
          quantity: qty,
          unitPrice: line.unitPrice,
          netAmount: lineNet,
          taxable: line.taxable !== false,
        };
      });

      if (dto.documentType === 'FACTURA' || dto.documentType === 'NOTA_DEBITO') {
        taxAmount = Math.round(netAmount * IVA_RATE);
      }
      const totalAmount = netAmount + exemptAmount + taxAmount;

      const invoice = await tx.purchaseInvoice.create({
        data: {
          companyId: dto.companyId,
          supplierId: dto.supplierId,
          branchId: dto.branchId ?? null,
          projectId: dto.projectId ?? null,
          costCenterId: dto.costCenterId ?? null,
          documentType: dto.documentType,
          folio: dto.folio,
          invoiceDate: new Date(dto.invoiceDate),
          dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
          receptionDate: dto.receptionDate ? new Date(dto.receptionDate) : new Date(),
          netAmount,
          taxAmount,
          exemptAmount,
          taxRate: IVA_RATE,
          totalAmount,
          status: 'PENDING',
          description: dto.description ?? null,
          notes: dto.notes ?? null,
          createdBy: userId,
          createdByName: userName,
          lines: { create: lineData },
        },
        include: {
          lines: {
            include: { account: { select: { code: true, name: true } } },
          },
          supplier: { select: { name: true, rut: true } },
        },
      });

      this.logger.log(
        `Factura ${dto.documentType} ${dto.folio} — ${supplier.name} — $${totalAmount.toLocaleString('es-CL')} — creada por ${userName}`,
      );

      return invoice;
    }, schemaName);
  }

  async post(
    invoiceId: string,
    companyId: string,
    userId: string,
    userName: string,
    ip?: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    // Leer la factura antes del transaction de posting
    const invoice = await this.prisma.runInTenantSchema(async (tx) => {
      return tx.purchaseInvoice.findFirst({
        where: { id: invoiceId, companyId },
        include: {
          lines: {
            include: { account: { select: { code: true, name: true } } },
          },
          supplier: { select: { name: true, rut: true } },
        },
      });
    }, schemaName);

    if (!invoice) throw new NotFoundException('Factura no encontrada');
    if (invoice.status !== 'PENDING') {
      throw new BadRequestException(
        `La factura ya está en estado ${invoice.status}`,
      );
    }

    // Resolver cuentas via AccountDetermination (DB-driven, no hardcoding)
    const accounts = await this.accountDetermination.resolveMany(
      companyId,
      'PURCHASES',
      ['IVA_CREDITO_FISCAL', 'PROVEEDORES'],
    );

    // Construir asiento contable
    // DEBE: cuentas de gasto por línea + IVA Crédito Fiscal
    // HABER: Proveedores Nacionales (total)
    const lines: any[] = [];

    for (const line of invoice.lines) {
      lines.push({
        accountCode: (line as any).account.code,
        debit: Number(line.netAmount),
        credit: 0,
        description: line.description,
        projectId: line.projectId ?? undefined,
        externalReference: `${invoice.documentType} ${invoice.folio} — ${(invoice as any).supplier.rut}`,
      });
    }

    // Exento (si aplica — sin IVA)
    if (Number(invoice.exemptAmount) > 0) {
      // Las líneas exentas ya están incluidas arriba, el IVA simplemente no se agrega
    }

    // IVA Crédito Fiscal
    if (Number(invoice.taxAmount) > 0) {
      lines.push({
        accountCode: accounts.IVA_CREDITO_FISCAL,
        debit: Number(invoice.taxAmount),
        credit: 0,
        description: `IVA CF — ${invoice.documentType} ${invoice.folio}`,
        externalReference: `${invoice.documentType} ${invoice.folio} — ${(invoice as any).supplier.rut}`,
      });
    }

    // Proveedores (HABER)
    lines.push({
      accountCode: accounts.PROVEEDORES,
      debit: 0,
      credit: Number(invoice.totalAmount),
      description: `${invoice.documentType} ${invoice.folio} — ${(invoice as any).supplier.name}`,
      externalReference: `${(invoice as any).supplier.rut} — Folio ${invoice.folio}`,
    });

    // Postear asiento
    const entry = await this.posting.post(
      {
        companyId,
        branchId: invoice.branchId ?? undefined,
        accountingDate: invoice.invoiceDate,
        documentDate: invoice.invoiceDate,
        description: `Compra — ${(invoice as any).supplier.name} — ${invoice.documentType} ${invoice.folio}`,
        originModule: 'PURCHASES',
        originDocumentId: invoiceId,
        originDocumentType: invoice.documentType,
        entryType: 'AUTOMATIC',
        lines,
      },
      userId,
      userName,
      ip,
    );

    // Marcar factura como POSTED
    await this.prisma.runInTenantSchema(async (tx) => {
      await tx.purchaseInvoice.update({
        where: { id: invoiceId },
        data: {
          status: 'POSTED',
          journalEntryId: entry.id,
          postedAt: new Date(),
          postedBy: userId,
        },
      });
    }, schemaName);

    this.logger.log(
      `Factura ${invoice.folio} contabilizada → asiento #${entry.correlative}`,
    );

    return { invoiceId, journalEntryId: entry.id, correlative: entry.correlative };
  }

  async registerPayment(
    invoiceId: string,
    companyId: string,
    paymentDate: string,
    paymentReference: string | undefined,
    userId: string,
    userName: string,
    ip?: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    const invoice = await this.prisma.runInTenantSchema(async (tx) => {
      return tx.purchaseInvoice.findFirst({
        where: { id: invoiceId, companyId },
        include: { supplier: { select: { name: true, rut: true } } },
      });
    }, schemaName);

    if (!invoice) throw new NotFoundException('Factura no encontrada');
    if (invoice.status !== 'POSTED') {
      throw new BadRequestException(
        'Solo se pueden pagar facturas en estado POSTED (contabilizadas)',
      );
    }

    const payAccounts = await this.accountDetermination.resolveMany(
      companyId,
      'PURCHASES',
      ['PROVEEDORES', 'BANCO_DEFAULT'],
    );

    const entry = await this.posting.post(
      {
        companyId,
        accountingDate: paymentDate,
        description: `Pago — ${(invoice as any).supplier.name} — ${invoice.documentType} ${invoice.folio}`,
        originModule: 'PURCHASES',
        originDocumentId: invoiceId,
        originDocumentType: 'PAYMENT',
        entryType: 'AUTOMATIC',
        lines: [
          {
            accountCode: payAccounts.PROVEEDORES,
            debit: Number(invoice.totalAmount),
            credit: 0,
            description: `Pago ${invoice.documentType} ${invoice.folio}`,
            externalReference: paymentReference ?? undefined,
          },
          {
            accountCode: payAccounts.BANCO_DEFAULT,
            debit: 0,
            credit: Number(invoice.totalAmount),
            description: `Pago a ${(invoice as any).supplier.name}`,
            externalReference: paymentReference ?? undefined,
          },
        ],
      },
      userId,
      userName,
      ip,
    );

    await this.prisma.runInTenantSchema(async (tx) => {
      await tx.purchaseInvoice.update({
        where: { id: invoiceId },
        data: {
          status: 'PAID',
          paidAt: new Date(paymentDate),
          paidBy: userId,
          paymentReference: paymentReference ?? null,
        },
      });
    }, schemaName);

    return { invoiceId, journalEntryId: entry.id, correlative: entry.correlative };
  }

  async cancel(
    invoiceId: string,
    companyId: string,
    reason: string,
    userId: string,
    userName: string,
    ip?: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    const invoice = await this.prisma.runInTenantSchema(async (tx) => {
      return tx.purchaseInvoice.findFirst({
        where: { id: invoiceId, companyId },
        include: { supplier: { select: { name: true } } },
      });
    }, schemaName);

    if (!invoice) throw new NotFoundException('Factura no encontrada');
    if (invoice.status === 'PAID') {
      throw new BadRequestException('No se puede anular una factura ya pagada');
    }
    if (invoice.status === 'CANCELLED') {
      throw new BadRequestException('La factura ya está anulada');
    }

    // Si ya fue contabilizada, reversar el asiento
    if (invoice.status === 'POSTED' && invoice.journalEntryId) {
      await this.posting.reverse(
        invoice.journalEntryId,
        companyId,
        `Anulación factura ${invoice.folio}: ${reason}`,
        userId,
        userName,
        ip,
      );
    }

    await this.prisma.runInTenantSchema(async (tx) => {
      await tx.purchaseInvoice.update({
        where: { id: invoiceId },
        data: { status: 'CANCELLED' },
      });
    }, schemaName);

    this.logger.warn(
      `Factura ${invoice.folio} ANULADA por ${userName} — ${reason}`,
    );

    return { cancelled: true };
  }
}
