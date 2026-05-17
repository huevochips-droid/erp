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
exports.GetJournalEntriesQuery = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
let GetJournalEntriesQuery = class GetJournalEntriesQuery {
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
            if (filter.periodId)
                where.periodId = filter.periodId;
            if (filter.status)
                where.status = filter.status;
            if (filter.originModule)
                where.originModule = filter.originModule;
            if (filter.dateFrom || filter.dateTo) {
                where.accountingDate = {};
                if (filter.dateFrom)
                    where.accountingDate.gte = new Date(filter.dateFrom);
                if (filter.dateTo)
                    where.accountingDate.lte = new Date(filter.dateTo);
            }
            if (filter.search) {
                where.OR = [
                    { description: { contains: filter.search, mode: 'insensitive' } },
                    { originDocumentId: { contains: filter.search, mode: 'insensitive' } },
                ];
            }
            const [entries, total] = await Promise.all([
                tx.journalEntry.findMany({
                    where,
                    orderBy: [{ accountingDate: 'asc' }, { correlative: 'asc' }],
                    skip,
                    take: limit,
                    include: {
                        lines: {
                            orderBy: { lineNumber: 'asc' },
                            include: {
                                account: { select: { code: true, name: true } },
                            },
                        },
                    },
                }),
                tx.journalEntry.count({ where }),
            ]);
            const agg = await tx.journalEntry.findMany({
                where,
                select: { lines: { select: { debit: true, credit: true } } },
            });
            let totalDebit = 0;
            let totalCredit = 0;
            for (const e of agg) {
                for (const l of e.lines) {
                    totalDebit += Number(l.debit);
                    totalCredit += Number(l.credit);
                }
            }
            const data = entries.map((e) => ({
                id: e.id,
                correlative: e.correlative,
                entryType: e.entryType,
                accountingDate: e.accountingDate,
                documentDate: e.documentDate,
                description: e.description,
                status: e.status,
                originModule: e.originModule,
                originDocumentId: e.originDocumentId,
                totalDebit: e.lines.reduce((s, l) => s + Number(l.debit), 0),
                totalCredit: e.lines.reduce((s, l) => s + Number(l.credit), 0),
                createdByName: e.createdByName,
                postedAt: e.postedAt,
                reversalOfEntryId: e.reversalOfEntryId,
                reversedByEntryId: e.reversedByEntryId,
                lines: e.lines.map((l) => ({
                    lineNumber: l.lineNumber,
                    accountCode: l.account.code,
                    accountName: l.account.name,
                    debit: Number(l.debit),
                    credit: Number(l.credit),
                    costCenterId: l.costCenterId,
                    projectId: l.projectId,
                    description: l.description,
                    externalReference: l.externalReference,
                })),
            }));
            return { data, total, page, limit, totalDebit, totalCredit };
        }, schemaName);
    }
};
exports.GetJournalEntriesQuery = GetJournalEntriesQuery;
exports.GetJournalEntriesQuery = GetJournalEntriesQuery = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], GetJournalEntriesQuery);
//# sourceMappingURL=get-journal-entries.query.js.map