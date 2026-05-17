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
var AccountDeterminationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccountDeterminationService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
let AccountDeterminationService = AccountDeterminationService_1 = class AccountDeterminationService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(AccountDeterminationService_1.name);
    }
    async resolve(companyId, module, transactionType) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        const rule = await this.prisma.runInTenantSchema(async (tx) => {
            return tx.accountDeterminationRule.findFirst({
                where: { companyId, module, transactionType, isActive: true },
                orderBy: { priority: 'desc' },
            });
        }, schemaName);
        if (rule)
            return rule.accountCode;
        const fallback = AccountDeterminationService_1.FALLBACK[transactionType];
        if (fallback) {
            this.logger.warn(`No DB rule for ${module}.${transactionType} — using fallback ${fallback}`);
            return fallback;
        }
        throw new common_1.NotFoundException(`No hay regla de determinación de cuenta para ${module}.${transactionType}`);
    }
    async resolveMany(companyId, module, keys) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        const rules = await this.prisma.runInTenantSchema(async (tx) => {
            return tx.accountDeterminationRule.findMany({
                where: {
                    companyId,
                    module,
                    transactionType: { in: keys },
                    isActive: true,
                },
                orderBy: { priority: 'desc' },
            });
        }, schemaName);
        const ruleMap = new Map(rules.map((r) => [r.transactionType, r.accountCode]));
        const result = {};
        for (const key of keys) {
            const code = ruleMap.get(key) ?? AccountDeterminationService_1.FALLBACK[key];
            if (!code) {
                throw new common_1.NotFoundException(`No hay regla de determinación de cuenta para ${module}.${key}`);
            }
            result[key] = code;
        }
        return result;
    }
    async listRules(companyId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.accountDeterminationRule.findMany({
                where: { companyId },
                orderBy: [{ module: 'asc' }, { transactionType: 'asc' }],
            });
        }, schemaName);
    }
    async upsertRule(companyId, module, transactionType, accountCode, description) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.accountDeterminationRule.upsert({
                where: { companyId_module_transactionType: { companyId, module, transactionType } },
                create: { companyId, module, transactionType, accountCode, description },
                update: { accountCode, description, updatedAt: new Date() },
            });
        }, schemaName);
    }
    async bulkSeed(companyId, rules) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            let created = 0;
            for (const r of rules) {
                await tx.accountDeterminationRule.upsert({
                    where: {
                        companyId_module_transactionType: {
                            companyId,
                            module: r.module,
                            transactionType: r.transactionType,
                        },
                    },
                    create: { companyId, ...r },
                    update: { accountCode: r.accountCode, description: r.description },
                });
                created++;
            }
            return { seeded: created };
        }, schemaName);
    }
};
exports.AccountDeterminationService = AccountDeterminationService;
AccountDeterminationService.FALLBACK = {
    IVA_CREDITO_FISCAL: '1.1.03.001',
    PROVEEDORES: '2.1.01.001',
    BANCO_DEFAULT: '1.1.01.003',
    SUELDOS_OBRA: '5.1.02.001',
    HORAS_EXTRA_OBRA: '5.1.02.002',
    COTIZ_OBRA: '5.1.02.003',
    GRAT_OBRA: '5.1.02.004',
    SUELDOS_ADM: '5.2.01.001',
    COTIZ_ADM: '5.2.01.002',
    GRAT_ADM: '5.2.01.003',
    REMUN_POR_PAGAR: '2.1.03.001',
    AFP_POR_PAGAR: '2.1.03.002',
    SALUD_POR_PAGAR: '2.1.03.003',
    MUTUAL_POR_PAGAR: '2.1.03.004',
    GRAT_POR_PAGAR: '2.1.03.005',
    IUE_POR_PAGAR: '2.1.02.004',
    INVENTARIO: '1.1.05.001',
    COSTO_VENTAS: '4.1.01.001',
    VARIACION_INVENTARIO: '4.1.01.002',
};
exports.AccountDeterminationService = AccountDeterminationService = AccountDeterminationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AccountDeterminationService);
//# sourceMappingURL=account-determination.service.js.map