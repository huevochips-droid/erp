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
exports.SuppliersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_guard_1 = require("../../../../shared/auth/guards/jwt.guard");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
const purchase_dto_1 = require("../../application/dtos/purchase.dto");
let SuppliersController = class SuppliersController {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(companyId, search, isActive) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const where = { companyId };
            if (isActive !== undefined)
                where.isActive = isActive === 'true';
            if (search) {
                where.OR = [
                    { name: { contains: search, mode: 'insensitive' } },
                    { rut: { contains: search } },
                    { tradeName: { contains: search, mode: 'insensitive' } },
                ];
            }
            return tx.supplier.findMany({
                where,
                orderBy: { name: 'asc' },
                select: {
                    id: true,
                    rut: true,
                    name: true,
                    tradeName: true,
                    city: true,
                    email: true,
                    phone: true,
                    paymentTerms: true,
                    isActive: true,
                    _count: { select: { purchaseInvoices: true } },
                },
            });
        }, schemaName);
    }
    async findOne(id, companyId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.supplier.findFirstOrThrow({ where: { id, companyId } });
        }, schemaName);
    }
    async create(dto) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.supplier.create({
                data: {
                    companyId: dto.companyId,
                    rut: dto.rut,
                    name: dto.name,
                    tradeName: dto.tradeName ?? null,
                    address: dto.address ?? null,
                    city: dto.city ?? null,
                    phone: dto.phone ?? null,
                    email: dto.email ?? null,
                    contactName: dto.contactName ?? null,
                    paymentTerms: dto.paymentTerms ?? 30,
                    notes: dto.notes ?? null,
                },
            });
        }, schemaName);
    }
    async update(id, companyId, dto) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.supplier.update({ where: { id }, data: dto });
        }, schemaName);
    }
};
exports.SuppliersController = SuppliersController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Lista proveedores' }),
    __param(0, (0, common_1.Query)('companyId')),
    __param(1, (0, common_1.Query)('search')),
    __param(2, (0, common_1.Query)('isActive')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], SuppliersController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Detalle proveedor' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Query)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], SuppliersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Crear proveedor' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [purchase_dto_1.CreateSupplierDto]),
    __metadata("design:returntype", Promise)
], SuppliersController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar proveedor' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Query)('companyId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, purchase_dto_1.UpdateSupplierDto]),
    __metadata("design:returntype", Promise)
], SuppliersController.prototype, "update", null);
exports.SuppliersController = SuppliersController = __decorate([
    (0, swagger_1.ApiTags)('Compras — Proveedores'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    (0, common_1.Controller)('purchases/suppliers'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SuppliersController);
//# sourceMappingURL=suppliers.controller.js.map