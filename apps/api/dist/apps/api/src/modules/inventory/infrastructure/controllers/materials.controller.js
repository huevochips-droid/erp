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
exports.MaterialsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_guard_1 = require("../../../../shared/auth/guards/jwt.guard");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
const inventory_dto_1 = require("../../application/dtos/inventory.dto");
let MaterialsController = class MaterialsController {
    constructor(prisma) {
        this.prisma = prisma;
    }
    list(companyId, search, materialType) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.material.findMany({
                where: {
                    companyId,
                    isActive: true,
                    ...(materialType ? { materialType } : {}),
                    ...(search
                        ? {
                            OR: [
                                { code: { contains: search, mode: 'insensitive' } },
                                { name: { contains: search, mode: 'insensitive' } },
                            ],
                        }
                        : {}),
                },
                orderBy: { code: 'asc' },
            });
        }, schemaName);
    }
    findOne(id, companyId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.material.findFirst({ where: { id, companyId } });
        }, schemaName);
    }
    create(companyId, dto, userId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.material.create({
                data: { companyId, createdBy: userId ?? null, ...dto },
            });
        }, schemaName);
    }
    update(id, companyId, dto) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.material.update({ where: { id }, data: { ...dto, updatedAt: new Date() } });
        }, schemaName);
    }
    deactivate(id, companyId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.material.update({
                where: { id },
                data: { isActive: false, updatedAt: new Date() },
            });
        }, schemaName);
    }
};
exports.MaterialsController = MaterialsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('companyId')),
    __param(1, (0, common_1.Query)('search')),
    __param(2, (0, common_1.Query)('materialType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], MaterialsController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], MaterialsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Query)('companyId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Query)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, inventory_dto_1.CreateMaterialDto, String]),
    __metadata("design:returntype", void 0)
], MaterialsController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('companyId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, inventory_dto_1.UpdateMaterialDto]),
    __metadata("design:returntype", void 0)
], MaterialsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], MaterialsController.prototype, "deactivate", null);
exports.MaterialsController = MaterialsController = __decorate([
    (0, swagger_1.ApiTags)('inventory/materials'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    (0, common_1.Controller)('inventory/materials'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MaterialsController);
//# sourceMappingURL=materials.controller.js.map