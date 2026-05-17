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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomizingController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_guard_1 = require("../../../../shared/auth/guards/jwt.guard");
const account_determination_service_1 = require("../../application/services/account-determination.service");
const number_range_service_1 = require("../../application/services/number-range.service");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
const customizing_dto_1 = require("../../application/dtos/customizing.dto");
let CustomizingController = class CustomizingController {
    constructor(adService, nrService, prisma) {
        this.adService = adService;
        this.nrService = nrService;
        this.prisma = prisma;
    }
    listRules(companyId) {
        return this.adService.listRules(companyId);
    }
    upsertRule(companyId, dto) {
        return this.adService.upsertRule(companyId, dto.module, dto.transactionType, dto.accountCode, dto.description);
    }
    seedRules(companyId, dto) {
        return this.adService.bulkSeed(companyId, dto.rules);
    }
    listRanges(companyId) {
        return this.nrService.listByCompany(companyId);
    }
    listDocClasses(companyId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.documentClass.findMany({
                where: { companyId },
                include: { numberRanges: true },
                orderBy: { code: 'asc' },
            });
        }, schemaName);
    }
    createDocClass(companyId, dto) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.documentClass.create({
                data: { companyId, ...dto },
            });
        }, schemaName);
    }
    listMovementTypes(companyId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.movementTypeConfig.findMany({
                where: { companyId },
                orderBy: { code: 'asc' },
            });
        }, schemaName);
    }
    createMovementType(companyId, dto) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.movementTypeConfig.create({
                data: { companyId, ...dto },
            });
        }, schemaName);
    }
    updateMovementType(id, companyId, dto) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.movementTypeConfig.update({
                where: { id },
                data: dto,
            });
        }, schemaName);
    }
};
exports.CustomizingController = CustomizingController;
__decorate([
    (0, common_1.Get)('account-rules'),
    __param(0, (0, common_1.Query)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CustomizingController.prototype, "listRules", null);
__decorate([
    (0, common_1.Post)('account-rules'),
    __param(0, (0, common_1.Query)('companyId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, customizing_dto_1.UpsertAccountRuleDto]),
    __metadata("design:returntype", void 0)
], CustomizingController.prototype, "upsertRule", null);
__decorate([
    (0, common_1.Post)('account-rules/seed'),
    __param(0, (0, common_1.Query)('companyId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, customizing_dto_1.BulkSeedRulesDto]),
    __metadata("design:returntype", void 0)
], CustomizingController.prototype, "seedRules", null);
__decorate([
    (0, common_1.Get)('number-ranges'),
    __param(0, (0, common_1.Query)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CustomizingController.prototype, "listRanges", null);
__decorate([
    (0, common_1.Get)('document-classes'),
    __param(0, (0, common_1.Query)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CustomizingController.prototype, "listDocClasses", null);
__decorate([
    (0, common_1.Post)('document-classes'),
    __param(0, (0, common_1.Query)('companyId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, customizing_dto_1.CreateDocumentClassDto]),
    __metadata("design:returntype", void 0)
], CustomizingController.prototype, "createDocClass", null);
__decorate([
    (0, common_1.Get)('movement-types'),
    __param(0, (0, common_1.Query)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CustomizingController.prototype, "listMovementTypes", null);
__decorate([
    (0, common_1.Post)('movement-types'),
    __param(0, (0, common_1.Query)('companyId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, customizing_dto_1.CreateMovementTypeDto]),
    __metadata("design:returntype", void 0)
], CustomizingController.prototype, "createMovementType", null);
__decorate([
    (0, common_1.Patch)('movement-types/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('companyId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], CustomizingController.prototype, "updateMovementType", null);
exports.CustomizingController = CustomizingController = __decorate([
    (0, swagger_1.ApiTags)('customizing'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    (0, common_1.Controller)('customizing'),
    __metadata("design:paramtypes", [account_determination_service_1.AccountDeterminationService,
        number_range_service_1.NumberRangeService,
        prisma_service_1.PrismaService])
], CustomizingController);
//# sourceMappingURL=customizing.controller.js.map