"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var PurchaseInvoiceCommand_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchaseInvoiceCommand = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
const accounting_posting_service_1 = require("../../../accounting/application/services/accounting-posting.service");
const account_determination_service_1 = require("../../../customizing/application/services/account-determination.service");
let PurchaseInvoiceCommand = PurchaseInvoiceCommand_1 = class PurchaseInvoiceCommand {
    constructor(prisma, posting, accountDetermination) {
        this.prisma = prisma;
        this.posting = posting;
        this.accountDetermination = accountDetermination;
        this.logger = new common_1.Logger(PurchaseInvoiceCommand_1.name);
    }
    async create(dto, userId, userName) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        const IVA_RATE = 0.19;
        return this.prisma.runInTenantSchema(async (tx) => {
            const supplier = await tx.supplier.findFirst({
                where: { id: dto.supplierId, companyId: dto.companyId },
            });
            if (!supplier)
                throw new common_1.NotFoundException('Proveedor no encontrado');
            if (!supplier.isActive) {
                throw new common_1.BadRequestException(`Proveedor "${supplier.name}" está inactivo`);
            }
            const existing = await tx.purchaseInvoice.findFirst({
                where: {
                    companyId: dto.companyId,
                    supplierId: dto.supplierId,
                    documentType: dto.documentType,
                    folio: dto.folio,
                },
            });
            if (existing) {
                throw new common_1.ConflictException(`Ya existe una ${dto.documentType} folio ${dto.folio} para este proveedor`);
            }
            const codes = [...new Set(dto.lines.map((l) => l.accountCode))];
            const accounts = await tx.account.findMany({
                where: { companyId: dto.companyId, code: { in: codes }, isActive: true },
                select: { id: true, code: true, name: true, accountType: true, isGroup: true },
            });
            const accountMap = new Map(accounts.map((a) => [a.code, a]));
            for (const code of codes) {
                const acc = accountMap.get(code);
                if (!acc)
                    throw new common_1.NotFoundException(`Cuenta no encontrada: ${code}`);
                if (acc.isGroup)
                    throw new common_1.BadRequestException(`"${code}" es una cuenta agrupadora`);
            }
            let netAmount = 0;
            let taxAmount = 0;
            let exemptAmount = 0;
            const lineData = dto.lines.map((line, idx) => {
                const qty = line.quantity ?? 1;
                const lineNet = qty * line.unitPrice;
                if (line.taxable !== false) {
                    netAmount += lineNet;
                }
                else {
                    exemptAmount += lineNet;
                }
                return {
                    companyId: dto.companyId,
                    lineNumber: idx + 1,
                    accountId: accountMap.get(line.accountCode).id,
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
            this.logger.log(`Factura ${dto.documentType} ${dto.folio} — ${supplier.name} — $${totalAmount.toLocaleString('es-CL')} — creada por ${userName}`);
            return invoice;
        }, schemaName);
    }
    async post(invoiceId, companyId, userId, userName, ip) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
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
        if (!invoice)
            throw new common_1.NotFoundException('Factura no encontrada');
        if (invoice.status !== 'PENDING') {
            throw new common_1.BadRequestException(`La factura ya está en estado ${invoice.status}`);
        }
        const accounts = await this.accountDetermination.resolveMany(companyId, 'PURCHASES', ['IVA_CREDITO_FISCAL', 'PROVEEDORES']);
        const lines = [];
        for (const line of invoice.lines) {
            lines.push({
                accountCode: line.account.code,
                debit: Number(line.netAmount),
                credit: 0,
                description: line.description,
                projectId: line.projectId ?? undefined,
                externalReference: `${invoice.documentType} ${invoice.folio} — ${invoice.supplier.rut}`,
            });
        }
        if (Number(invoice.exemptAmount) > 0) {
        }
        if (Number(invoice.taxAmount) > 0) {
            lines.push({
                accountCode: accounts.IVA_CREDITO_FISCAL,
                debit: Number(invoice.taxAmount),
                credit: 0,
                description: `IVA CF — ${invoice.documentType} ${invoice.folio}`,
                externalReference: `${invoice.documentType} ${invoice.folio} — ${invoice.supplier.rut}`,
            });
        }
        lines.push({
            accountCode: accounts.PROVEEDORES,
            debit: 0,
            credit: Number(invoice.totalAmount),
            description: `${invoice.documentType} ${invoice.folio} — ${invoice.supplier.name}`,
            externalReference: `${invoice.supplier.rut} — Folio ${invoice.folio}`,
        });
        const entry = await this.posting.post({
            companyId,
            branchId: invoice.branchId ?? undefined,
            accountingDate: invoice.invoiceDate,
            documentDate: invoice.invoiceDate,
            description: `Compra — ${invoice.supplier.name} — ${invoice.documentType} ${invoice.folio}`,
            originModule: 'PURCHASES',
            originDocumentId: invoiceId,
            originDocumentType: invoice.documentType,
            entryType: 'AUTOMATIC',
            lines,
        }, userId, userName, ip);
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
        this.logger.log(`Factura ${invoice.folio} contabilizada → asiento #${entry.correlative}`);
        return { invoiceId, journalEntryId: entry.id, correlative: entry.correlative };
    }
    async registerPayment(invoiceId, companyId, paymentDate, paymentReference, userId, userName, ip) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        const invoice = await this.prisma.runInTenantSchema(async (tx) => {
            return tx.purchaseInvoice.findFirst({
                where: { id: invoiceId, companyId },
                include: { supplier: { select: { name: true, rut: true } } },
            });
        }, schemaName);
        if (!invoice)
            throw new common_1.NotFoundException('Factura no encontrada');
        if (invoice.status !== 'POSTED') {
            throw new common_1.BadRequestException('Solo se pueden pagar facturas en estado POSTED (contabilizadas)');
        }
        const payAccounts = await this.accountDetermination.resolveMany(companyId, 'PURCHASES', ['PROVEEDORES', 'BANCO_DEFAULT']);
        const entry = await this.posting.post({
            companyId,
            accountingDate: paymentDate,
            description: `Pago — ${invoice.supplier.name} — ${invoice.documentType} ${invoice.folio}`,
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
                    description: `Pago a ${invoice.supplier.name}`,
                    externalReference: paymentReference ?? undefined,
                },
            ],
        }, userId, userName, ip);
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
    async cancel(invoiceId, companyId, reason, userId, userName, ip) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        const invoice = await this.prisma.runInTenantSchema(async (tx) => {
            return tx.purchaseInvoice.findFirst({
                where: { id: invoiceId, companyId },
                include: { supplier: { select: { name: true } } },
            });
        }, schemaName);
        if (!invoice)
            throw new common_1.NotFoundException('Factura no encontrada');
        if (invoice.status === 'PAID') {
            throw new common_1.BadRequestException('No se puede anular una factura ya pagada');
        }
        if (invoice.status === 'CANCELLED') {
            throw new common_1.BadRequestException('La factura ya está anulada');
        }
        if (invoice.status === 'POSTED' && invoice.journalEntryId) {
            await this.posting.reverse(invoice.journalEntryId, companyId, `Anulación factura ${invoice.folio}: ${reason}`, userId, userName, ip);
        }
        await this.prisma.runInTenantSchema(async (tx) => {
            await tx.purchaseInvoice.update({
                where: { id: invoiceId },
                data: { status: 'CANCELLED' },
            });
        }, schemaName);
        this.logger.warn(`Factura ${invoice.folio} ANULADA por ${userName} — ${reason}`);
        return { cancelled: true };
    }
};
exports.PurchaseInvoiceCommand = PurchaseInvoiceCommand;
exports.PurchaseInvoiceCommand = PurchaseInvoiceCommand = PurchaseInvoiceCommand_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        accounting_posting_service_1.AccountingPostingService,
        account_determination_service_1.AccountDeterminationService])
], PurchaseInvoiceCommand);
//# sourceMappingURL=purchase-invoice.command.js.map