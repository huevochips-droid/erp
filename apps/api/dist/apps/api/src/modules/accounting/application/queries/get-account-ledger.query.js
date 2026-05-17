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
exports.GetAccountLedgerQuery = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
let GetAccountLedgerQuery = class GetAccountLedgerQuery {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async execute(filter) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const account = await tx.account.findFirst({
                where: { companyId: filter.companyId, code: filter.accountCode },
            });
            if (!account) {
                throw new common_1.NotFoundException(`Cuenta no encontrada: ${filter.accountCode}`);
            }
            const lineWhere = {
                companyId: filter.companyId,
                accountId: account.id,
                journalEntry: { status: 'POSTED' },
            };
            if (filter.periodId)
                lineWhere.periodId = filter.periodId;
            if (filter.dateFrom || filter.dateTo) {
                lineWhere.journalEntry = {
                    ...lineWhere.journalEntry,
                    accountingDate: {},
                };
                if (filter.dateFrom)
                    lineWhere.journalEntry.accountingDate.gte = new Date(filter.dateFrom);
                if (filter.dateTo)
                    lineWhere.journalEntry.accountingDate.lte = new Date(filter.dateTo);
            }
            const lines = await tx.journalEntryLine.findMany({
                where: lineWhere,
                orderBy: [
                    { journalEntry: { accountingDate: 'asc' } },
                    { journalEntry: { correlative: 'asc' } },
                    { lineNumber: 'asc' },
                ],
                include: {
                    journalEntry: {
                        select: {
                            correlative: true,
                            accountingDate: true,
                            description: true,
                            originModule: true,
                            id: true,
                        },
                    },
                },
            });
            let balance = 0;
            const movements = lines.map((l) => {
                const debit = Number(l.debit);
                const credit = Number(l.credit);
                balance += debit - credit;
                return {
                    date: l.journalEntry.accountingDate,
                    correlative: l.journalEntry.correlative,
                    entryId: l.journalEntry.id,
                    description: l.description ?? l.journalEntry.description,
                    debit,
                    credit,
                    balance,
                    originModule: l.journalEntry.originModule,
                };
            });
            const totalDebit = movements.reduce((s, m) => s + m.debit, 0);
            const totalCredit = movements.reduce((s, m) => s + m.credit, 0);
            return {
                accountCode: account.code,
                accountName: account.name,
                accountType: account.accountType,
                openingBalance: 0,
                movements,
                totalDebit,
                totalCredit,
                closingBalance: totalDebit - totalCredit,
            };
        }, schemaName);
    }
};
exports.GetAccountLedgerQuery = GetAccountLedgerQuery;
exports.GetAccountLedgerQuery = GetAccountLedgerQuery = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], GetAccountLedgerQuery);
//# sourceMappingURL=get-account-ledger.query.js.map