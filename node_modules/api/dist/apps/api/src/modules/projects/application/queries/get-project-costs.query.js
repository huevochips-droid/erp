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
exports.GetProjectCostsQuery = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
let GetProjectCostsQuery = class GetProjectCostsQuery {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async execute(projectId, companyId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const project = await tx.project.findFirst({
                where: { id: projectId, companyId },
                include: {
                    budgetLines: {
                        include: {
                            account: { select: { id: true, code: true, name: true } },
                        },
                    },
                },
            });
            if (!project)
                throw new common_1.NotFoundException('Proyecto no encontrado');
            const actualLines = await tx.journalEntryLine.findMany({
                where: {
                    companyId,
                    projectId,
                    journalEntry: { status: 'POSTED' },
                    account: { accountType: 'EXPENSE' },
                },
                include: {
                    account: { select: { id: true, code: true, name: true } },
                    journalEntry: {
                        select: { accountingDate: true, periodId: true },
                    },
                },
            });
            const actualByAccount = new Map();
            for (const line of actualLines) {
                const acc = line.account;
                const key = acc.id;
                const existing = actualByAccount.get(key);
                const cost = Number(line.debit) - Number(line.credit);
                if (existing) {
                    existing.actual += cost;
                }
                else {
                    actualByAccount.set(key, {
                        accountCode: acc.code,
                        accountName: acc.name,
                        actual: cost,
                    });
                }
            }
            const budgetByAccount = new Map();
            for (const bl of project.budgetLines) {
                const acc = bl.account;
                const key = acc.id;
                const existing = budgetByAccount.get(key);
                const amount = Number(bl.totalCost);
                if (existing) {
                    existing.budgeted += amount;
                }
                else {
                    budgetByAccount.set(key, {
                        accountCode: acc.code,
                        accountName: acc.name,
                        budgeted: amount,
                    });
                }
            }
            const allAccountIds = new Set([
                ...budgetByAccount.keys(),
                ...actualByAccount.keys(),
            ]);
            const byAccount = [...allAccountIds].map((id) => {
                const budget = budgetByAccount.get(id);
                const actual = actualByAccount.get(id);
                const budgeted = budget?.budgeted ?? 0;
                const actualAmt = actual?.actual ?? 0;
                const variance = budgeted - actualAmt;
                return {
                    accountCode: budget?.accountCode ?? actual.accountCode,
                    accountName: budget?.accountName ?? actual.accountName,
                    budgeted,
                    actual: actualAmt,
                    variance,
                    variancePct: budgeted > 0 ? (variance / budgeted) * 100 : 0,
                };
            }).sort((a, b) => a.accountCode.localeCompare(b.accountCode));
            const byPeriodMap = new Map();
            for (const line of actualLines) {
                const date = line.journalEntry.accountingDate;
                const key = `${date.getFullYear()}-${date.getMonth() + 1}`;
                byPeriodMap.set(key, (byPeriodMap.get(key) ?? 0) + (Number(line.debit) - Number(line.credit)));
            }
            const byPeriod = [...byPeriodMap.entries()]
                .map(([key, cost]) => {
                const [year, month] = key.split('-').map(Number);
                return { year, month, cost };
            })
                .sort((a, b) => a.year !== b.year ? a.year - b.year : a.month - b.month);
            const budgetAmount = Number(project.budgetAmount ?? 0);
            const actualCost = actualLines.reduce((s, l) => s + (Number(l.debit) - Number(l.credit)), 0);
            const budgetVariance = budgetAmount - actualCost;
            return {
                projectId: project.id,
                projectCode: project.code,
                projectName: project.name,
                status: project.status,
                contractAmount: Number(project.contractAmount ?? 0),
                budgetAmount,
                actualCost,
                budgetVariance,
                budgetVariancePct: budgetAmount > 0 ? (budgetVariance / budgetAmount) * 100 : 0,
                completionPercent: Number(project.completionPercent),
                byAccount,
                byPeriod,
            };
        }, schemaName);
    }
};
exports.GetProjectCostsQuery = GetProjectCostsQuery;
exports.GetProjectCostsQuery = GetProjectCostsQuery = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], GetProjectCostsQuery);
//# sourceMappingURL=get-project-costs.query.js.map