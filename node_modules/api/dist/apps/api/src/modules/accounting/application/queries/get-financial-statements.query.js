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
exports.GetFinancialStatementsQuery = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
let GetFinancialStatementsQuery = class GetFinancialStatementsQuery {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getTrialBalance(filter) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const { where, periodName, dateFrom, dateTo } = await this.buildFilter(tx, filter);
            const lines = await tx.journalEntryLine.groupBy({
                by: ['accountId'],
                where: {
                    companyId: filter.companyId,
                    journalEntry: { ...where, status: 'POSTED' },
                },
                _sum: { debit: true, credit: true },
            });
            const accountIds = lines.map((l) => l.accountId);
            const accounts = await tx.account.findMany({
                where: { id: { in: accountIds } },
                orderBy: { code: 'asc' },
            });
            const accountMap = new Map(accounts.map((a) => [a.id, a]));
            const result = lines
                .map((l) => {
                const account = accountMap.get(l.accountId);
                const debit = Number(l._sum.debit ?? 0);
                const credit = Number(l._sum.credit ?? 0);
                return {
                    code: account.code,
                    name: account.name,
                    accountType: account.accountType,
                    totalDebit: debit,
                    totalCredit: credit,
                    balance: debit - credit,
                };
            })
                .sort((a, b) => a.code.localeCompare(b.code));
            const totalDebit = result.reduce((s, l) => s + l.totalDebit, 0);
            const totalCredit = result.reduce((s, l) => s + l.totalCredit, 0);
            return {
                periodName,
                lines: result,
                totalDebit,
                totalCredit,
                isBalanced: Math.abs(totalDebit - totalCredit) < 0.01,
            };
        }, schemaName);
    }
    async getIncomeStatement(filter) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const { where, periodName, dateFrom, dateTo } = await this.buildFilter(tx, filter);
            const balances = await this.getAccountBalances(tx, filter.companyId, where, ['INCOME', 'EXPENSE']);
            const revenueAccounts = balances.filter((a) => a.accountType === 'INCOME');
            const expenseAccounts = balances.filter((a) => a.accountType === 'EXPENSE');
            const revenue = this.buildHierarchy(revenueAccounts);
            const expenses = this.buildHierarchy(expenseAccounts);
            const totalRevenue = revenueAccounts.reduce((s, a) => s + (a.credit - a.debit), 0);
            const totalExpenses = expenseAccounts.reduce((s, a) => s + (a.debit - a.credit), 0);
            return {
                periodName,
                dateFrom,
                dateTo,
                revenue,
                expenses,
                totalRevenue,
                totalExpenses,
                netIncome: totalRevenue - totalExpenses,
            };
        }, schemaName);
    }
    async getBalanceSheet(filter) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const { where, periodName, dateTo } = await this.buildFilter(tx, filter);
            const allTimeWhere = {
                accountingDate: { lte: dateTo },
            };
            const balances = await this.getAccountBalances(tx, filter.companyId, allTimeWhere, ['ASSET', 'LIABILITY', 'EQUITY', 'INCOME', 'EXPENSE']);
            const assets = this.buildHierarchy(balances.filter((a) => a.accountType === 'ASSET'));
            const liabilities = this.buildHierarchy(balances.filter((a) => a.accountType === 'LIABILITY'));
            const equityAccounts = balances.filter((a) => a.accountType === 'EQUITY');
            const incomeAccounts = balances.filter((a) => a.accountType === 'INCOME');
            const expenseAccounts = balances.filter((a) => a.accountType === 'EXPENSE');
            const netIncome = incomeAccounts.reduce((s, a) => s + (a.credit - a.debit), 0) -
                expenseAccounts.reduce((s, a) => s + (a.debit - a.credit), 0);
            const equity = this.buildHierarchy(equityAccounts);
            const totalAssets = balances
                .filter((a) => a.accountType === 'ASSET')
                .reduce((s, a) => s + (a.debit - a.credit), 0);
            const totalLiabilities = balances
                .filter((a) => a.accountType === 'LIABILITY')
                .reduce((s, a) => s + (a.credit - a.debit), 0);
            const totalEquity = balances
                .filter((a) => a.accountType === 'EQUITY')
                .reduce((s, a) => s + (a.credit - a.debit), 0);
            const totalLiabilitiesAndEquity = totalLiabilities + totalEquity + netIncome;
            return {
                periodName,
                asOf: dateTo,
                assets,
                liabilities,
                equity,
                totalAssets,
                totalLiabilitiesAndEquity,
                isBalanced: Math.abs(totalAssets - totalLiabilitiesAndEquity) < 1,
            };
        }, schemaName);
    }
    async buildFilter(tx, filter) {
        let dateFrom;
        let dateTo;
        let periodName;
        if (filter.periodId) {
            const period = await tx.accountingPeriod.findFirst({
                where: { id: filter.periodId, companyId: filter.companyId },
            });
            if (!period)
                throw new common_1.BadRequestException('Período no encontrado');
            dateFrom = period.startDate;
            dateTo = period.endDate;
            periodName = period.name;
        }
        else if (filter.dateFrom && filter.dateTo) {
            dateFrom = new Date(filter.dateFrom);
            dateTo = new Date(filter.dateTo);
            periodName = `${filter.dateFrom} al ${filter.dateTo}`;
        }
        else {
            throw new common_1.BadRequestException('Debe especificar periodId o rango de fechas (dateFrom + dateTo)');
        }
        return {
            where: {
                accountingDate: { gte: dateFrom, lte: dateTo },
            },
            periodName,
            dateFrom,
            dateTo,
        };
    }
    async getAccountBalances(tx, companyId, entryWhere, types) {
        const lines = await tx.journalEntryLine.groupBy({
            by: ['accountId'],
            where: {
                companyId,
                journalEntry: { ...entryWhere, status: 'POSTED' },
            },
            _sum: { debit: true, credit: true },
        });
        const accountIds = lines.map((l) => l.accountId);
        const accounts = await tx.account.findMany({
            where: {
                id: { in: accountIds },
                accountType: { in: types },
            },
            orderBy: { code: 'asc' },
        });
        const accountMap = new Map(accounts.map((a) => [a.id, a]));
        return lines
            .filter((l) => accountMap.has(l.accountId))
            .map((l) => {
            const account = accountMap.get(l.accountId);
            return {
                id: account.id,
                code: account.code,
                name: account.name,
                accountType: account.accountType,
                level: account.level,
                parentId: account.parentId,
                isGroup: account.isGroup,
                debit: Number(l._sum.debit ?? 0),
                credit: Number(l._sum.credit ?? 0),
            };
        });
    }
    buildHierarchy(accounts, parentId = null, level = 1) {
        return accounts
            .filter((a) => a.parentId === parentId)
            .map((a) => ({
            code: a.code,
            name: a.name,
            level: a.level,
            isGroup: a.isGroup,
            debit: a.debit,
            credit: a.credit,
            balance: a.debit - a.credit,
            children: this.buildHierarchy(accounts, a.id, level + 1),
        }));
    }
};
exports.GetFinancialStatementsQuery = GetFinancialStatementsQuery;
exports.GetFinancialStatementsQuery = GetFinancialStatementsQuery = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], GetFinancialStatementsQuery);
//# sourceMappingURL=get-financial-statements.query.js.map