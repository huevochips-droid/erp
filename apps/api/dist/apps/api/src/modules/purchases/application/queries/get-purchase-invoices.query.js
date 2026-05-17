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
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetPurchaseInvoicesQuery = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
let GetPurchaseInvoicesQuery = class GetPurchaseInvoicesQuery {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async execute(filter) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        const page = filter.page ?? 1;
        const limit = Math.min(filter.limit ?? 50, 200);
        const skip = (page - 1) * limit;
        return this.prisma.runInTenantSchema(async (tx) => {
            const where = { companyId: filter.companyId };
            if (filter.supplierId)
                where.supplierId = filter.supplierId;
            if (filter.status)
                where.status = filter.status;
            if (filter.documentType)
                where.documentType = filter.documentType;
            if (filter.projectId)
                where.projectId = filter.projectId;
            if (filter.dateFrom || filter.dateTo) {
                where.invoiceDate = {};
                if (filter.dateFrom)
                    where.invoiceDate.gte = new Date(filter.dateFrom);
                if (filter.dateTo)
                    where.invoiceDate.lte = new Date(filter.dateTo);
            }
            if (filter.search) {
                where.OR = [
                    { folio: { contains: filter.search, mode: 'insensitive' } },
                    { description: { contains: filter.search, mode: 'insensitive' } },
                    { supplier: { name: { contains: filter.search, mode: 'insensitive' } } },
                    { supplier: { rut: { contains: filter.search } } },
                ];
            }
            const [invoices, total] = await Promise.all([
                tx.purchaseInvoice.findMany({
                    where,
                    orderBy: { invoiceDate: 'desc' },
                    skip,
                    take: limit,
                    select: {
                        id: true,
                        documentType: true,
                        folio: true,
                        invoiceDate: true,
                        dueDate: true,
                        netAmount: true,
                        taxAmount: true,
                        totalAmount: true,
                        status: true,
                        journalEntryId: true,
                        postedAt: true,
                        paidAt: true,
                        description: true,
                        projectId: true,
                        supplier: { select: { id: true, name: true, rut: true } },
                    },
                }),
                tx.purchaseInvoice.count({ where }),
            ]);
            const totals = await tx.purchaseInvoice.aggregate({
                where,
                _sum: { netAmount: true, taxAmount: true, totalAmount: true },
            });
            return {
                data: invoices.map((inv) => ({
                    ...inv,
                    netAmount: Number(inv.netAmount),
                    taxAmount: Number(inv.taxAmount),
                    totalAmount: Number(inv.totalAmount),
                })),
                total,
                page,
                limit,
                totals: {
                    netAmount: Number(totals._sum.netAmount ?? 0),
                    taxAmount: Number(totals._sum.taxAmount ?? 0),
                    totalAmount: Number(totals._sum.totalAmount ?? 0),
                },
            };
        }, schemaName);
    }
    async findOne(invoiceId, companyId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.purchaseInvoice.findFirstOrThrow({
                where: { id: invoiceId, companyId },
                include: {
                    supplier: true,
                    lines: {
                        orderBy: { lineNumber: 'asc' },
                        include: {
                            account: { select: { code: true, name: true, accountType: true } },
                        },
                    },
                },
            });
        }, schemaName);
    }
    async getSupplierBalance(companyId, supplierId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const [supplier, agg] = await Promise.all([
                tx.supplier.findFirstOrThrow({ where: { id: supplierId, companyId } }),
                tx.purchaseInvoice.aggregate({
                    where: {
                        companyId,
                        supplierId,
                        status: { in: ['POSTED', 'PENDING'] },
                    },
                    _sum: { totalAmount: true },
                    _count: true,
                }),
            ]);
            const pending = await tx.purchaseInvoice.findMany({
                where: { companyId, supplierId, status: { in: ['POSTED', 'PENDING'] } },
                select: {
                    id: true,
                    documentType: true,
                    folio: true,
                    invoiceDate: true,
                    dueDate: true,
                    totalAmount: true,
                    status: true,
                },
                orderBy: { dueDate: 'asc' },
            });
            return {
                supplier,
                totalDebt: Number(agg._sum.totalAmount ?? 0),
                invoiceCount: agg._count,
                pendingInvoices: pending.map((p) => ({
                    ...p,
                    totalAmount: Number(p.totalAmount),
                })),
            };
        }, schemaName);
    }
};
exports.GetPurchaseInvoicesQuery = GetPurchaseInvoicesQuery;
exports.GetPurchaseInvoicesQuery = GetPurchaseInvoicesQuery = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], GetPurchaseInvoicesQuery);
//# sourceMappingURL=get-purchase-invoices.query.js.map