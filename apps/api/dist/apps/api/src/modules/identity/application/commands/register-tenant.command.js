"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var RegisterTenantCommand_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegisterTenantCommand = void 0;
const common_1 = require("@nestjs/common");
const bcrypt = __importStar(require("bcrypt"));
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const shared_utils_1 = require("../../../../../../../packages/shared-utils/src");
const shared_utils_2 = require("../../../../../../../packages/shared-utils/src");
let RegisterTenantCommand = RegisterTenantCommand_1 = class RegisterTenantCommand {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(RegisterTenantCommand_1.name);
    }
    async execute(dto) {
        const { company, owner } = dto;
        const rutClean = company.rut.replace(/[.\-]/g, '').toUpperCase();
        if (!(0, shared_utils_1.validateRut)(company.rut)) {
            throw new common_1.ConflictException('RUT de empresa inválido');
        }
        const existingUser = await this.prisma.globalUser.findUnique({
            where: { email: owner.email.toLowerCase() },
        });
        if (existingUser) {
            throw new common_1.ConflictException('El email ya está registrado');
        }
        const slug = this.generateSlug(company.businessName);
        const schemaName = `tenant_${slug.replace(/-/g, '_').substring(0, 30)}`;
        const existingTenant = await this.prisma.tenant.findUnique({ where: { slug } });
        if (existingTenant) {
            throw new common_1.ConflictException('Esta empresa ya está registrada');
        }
        this.logger.log(`Creando tenant: ${slug} (schema: ${schemaName})`);
        await this.prisma.createTenantSchema(schemaName);
        const tenant = await this.prisma.tenant.create({
            data: { slug, name: company.businessName, schemaName, status: 'TRIAL' },
        });
        const hashedPassword = await bcrypt.hash(owner.password, 12);
        const user = await this.prisma.globalUser.create({
            data: {
                email: owner.email.toLowerCase(),
                hashedPassword,
                fullName: owner.fullName,
            },
        });
        await this.prisma.tenantMembership.create({
            data: { tenantId: tenant.id, userId: user.id, isOwner: true },
        });
        const companyRecord = await this.prisma.runInTenantSchema(async (tx) => {
            const newCompany = await tx.company.create({
                data: {
                    rut: (0, shared_utils_1.formatRut)(company.rut),
                    businessName: company.businessName,
                    tradeName: company.tradeName,
                    address: company.address,
                    commune: company.commune,
                    phone: company.phone,
                    industry: company.industry,
                    template: company.industry.toLowerCase(),
                    taxRegime: 'GENERAL',
                    currency: 'CLP',
                },
            });
            await tx.branch.create({
                data: {
                    companyId: newCompany.id,
                    name: company.tradeName ?? company.businessName,
                    address: company.address,
                    isHeadquarters: true,
                },
            });
            await tx.userCompanyRole.create({
                data: {
                    userId: user.id,
                    companyId: newCompany.id,
                    role: 'OWNER',
                },
            });
            const now = new Date();
            const year = now.getFullYear();
            const month = now.getMonth() + 1;
            await tx.accountingPeriod.create({
                data: {
                    companyId: newCompany.id,
                    year,
                    month,
                    name: (0, shared_utils_2.formatPeriodName)(year, month),
                    startDate: (0, shared_utils_2.getPeriodStart)(year, month),
                    endDate: (0, shared_utils_2.getPeriodEnd)(year, month),
                    status: 'OPEN',
                    openedAt: new Date(),
                    openedBy: user.id,
                },
            });
            return newCompany;
        }, schemaName);
        this.logger.log(`Tenant creado exitosamente: ${tenant.id} — Empresa: ${companyRecord.id}`);
        return { tenantId: tenant.id, companyId: companyRecord.id };
    }
    generateSlug(name) {
        return name
            .toLowerCase()
            .normalize('NFD')
            .replace(/[̀-ͯ]/g, '')
            .replace(/[^a-z0-9\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-')
            .substring(0, 40);
    }
};
exports.RegisterTenantCommand = RegisterTenantCommand;
exports.RegisterTenantCommand = RegisterTenantCommand = RegisterTenantCommand_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], RegisterTenantCommand);
//# sourceMappingURL=register-tenant.command.js.map