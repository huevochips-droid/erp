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
exports.PeriodsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const swagger_2 = require("@nestjs/swagger");
const jwt_guard_1 = require("../../../../shared/auth/guards/jwt.guard");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
const close_period_command_1 = require("../../application/commands/close-period.command");
class CreatePeriodDto {
}
__decorate([
    (0, swagger_2.ApiProperty)({ example: 'Enero 2024' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePeriodDto.prototype, "name", void 0);
__decorate([
    (0, swagger_2.ApiProperty)({ example: '2024-01-01' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreatePeriodDto.prototype, "startDate", void 0);
__decorate([
    (0, swagger_2.ApiProperty)({ example: '2024-01-31' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreatePeriodDto.prototype, "endDate", void 0);
__decorate([
    (0, swagger_2.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePeriodDto.prototype, "companyId", void 0);
class ClosePeriodDto {
}
__decorate([
    (0, swagger_2.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ClosePeriodDto.prototype, "companyId", void 0);
class ReopenPeriodDto {
}
__decorate([
    (0, swagger_2.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ReopenPeriodDto.prototype, "companyId", void 0);
__decorate([
    (0, swagger_2.ApiProperty)({ example: 'Corrección de asiento por error de digitación' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(10),
    __metadata("design:type", String)
], ReopenPeriodDto.prototype, "reason", void 0);
let PeriodsController = class PeriodsController {
    constructor(prisma, closePeriod) {
        this.prisma = prisma;
        this.closePeriod = closePeriod;
    }
    async findAll(companyId, status) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const where = { companyId };
            if (status)
                where.status = status;
            return tx.accountingPeriod.findMany({
                where,
                orderBy: { startDate: 'desc' },
                select: {
                    id: true,
                    name: true,
                    startDate: true,
                    endDate: true,
                    status: true,
                    closedAt: true,
                    closedBy: true,
                    openedAt: true,
                    openedBy: true,
                    _count: { select: { journalEntries: true } },
                },
            });
        }, schemaName);
    }
    async findOne(id, companyId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const period = await tx.accountingPeriod.findFirstOrThrow({
                where: { id, companyId },
            });
            const stats = await tx.journalEntry.groupBy({
                by: ['status'],
                where: { periodId: id, companyId },
                _count: true,
                _sum: { correlative: false },
            });
            return { ...period, stats };
        }, schemaName);
    }
    async create(dto, req) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const start = new Date(dto.startDate);
            return tx.accountingPeriod.create({
                data: {
                    companyId: dto.companyId,
                    name: dto.name,
                    year: start.getFullYear(),
                    month: start.getMonth() + 1,
                    startDate: start,
                    endDate: new Date(dto.endDate),
                    status: 'OPEN',
                    openedAt: new Date(),
                    openedBy: req.user.sub,
                },
            });
        }, schemaName);
    }
    async close(id, dto, req) {
        return this.closePeriod.execute(id, dto.companyId, req.user.sub);
    }
    async reopen(id, dto, req) {
        return this.closePeriod.reopen(id, dto.companyId, req.user.sub, dto.reason);
    }
};
exports.PeriodsController = PeriodsController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Lista períodos contables' }),
    __param(0, (0, common_1.Query)('companyId')),
    __param(1, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], PeriodsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Detalle de período' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Query)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], PeriodsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Crear período contable' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreatePeriodDto, Object]),
    __metadata("design:returntype", Promise)
], PeriodsController.prototype, "create", null);
__decorate([
    (0, common_1.Post)(':id/close'),
    (0, swagger_1.ApiOperation)({ summary: 'Cerrar período contable' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ClosePeriodDto, Object]),
    __metadata("design:returntype", Promise)
], PeriodsController.prototype, "close", null);
__decorate([
    (0, common_1.Post)(':id/reopen'),
    (0, swagger_1.ApiOperation)({ summary: 'Reabrir período contable (solo CERRADO)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ReopenPeriodDto, Object]),
    __metadata("design:returntype", Promise)
], PeriodsController.prototype, "reopen", null);
exports.PeriodsController = PeriodsController = __decorate([
    (0, swagger_1.ApiTags)('Contabilidad — Períodos'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    (0, common_1.Controller)('accounting/periods'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        close_period_command_1.ClosePeriodCommand])
], PeriodsController);
//# sourceMappingURL=periods.controller.js.map