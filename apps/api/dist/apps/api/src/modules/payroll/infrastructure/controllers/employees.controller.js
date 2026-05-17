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
exports.EmployeesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const jwt_guard_1 = require("../../../../shared/auth/guards/jwt.guard");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
const payroll_dto_1 = require("../../application/dtos/payroll.dto");
class TerminateEmployeeDto {
}
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], TerminateEmployeeDto.prototype, "terminationDate", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TerminateEmployeeDto.prototype, "terminationReason", void 0);
const AFP_RATES = {
    CAPITAL: 0.1044,
    CUPRUM: 0.1044,
    HABITAT: 0.1027,
    PLANVITAL: 0.1057,
    PROVIDA: 0.1058,
    UNO: 0.1049,
};
let EmployeesController = class EmployeesController {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(companyId, status, search, contractType) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const where = { companyId };
            if (status)
                where.status = status;
            if (contractType)
                where.contractType = contractType;
            if (search) {
                where.OR = [
                    { firstName: { contains: search, mode: 'insensitive' } },
                    { lastName: { contains: search, mode: 'insensitive' } },
                    { rut: { contains: search } },
                    { position: { contains: search, mode: 'insensitive' } },
                ];
            }
            return tx.employee.findMany({
                where,
                orderBy: [{ status: 'asc' }, { lastName: 'asc' }],
                select: {
                    id: true,
                    rut: true,
                    firstName: true,
                    lastName: true,
                    position: true,
                    department: true,
                    contractType: true,
                    baseSalary: true,
                    startDate: true,
                    status: true,
                    afpCode: true,
                    healthSystem: true,
                },
            });
        }, schemaName);
    }
    async findOne(id, companyId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.employee.findFirstOrThrow({ where: { id, companyId } });
        }, schemaName);
    }
    async create(dto) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const afpRate = dto.afpRate ?? AFP_RATES[dto.afpCode ?? 'CAPITAL'] ?? 0.1044;
            return tx.employee.create({
                data: {
                    companyId: dto.companyId,
                    branchId: dto.branchId ?? null,
                    costCenterId: dto.costCenterId ?? null,
                    projectId: dto.projectId ?? null,
                    rut: dto.rut,
                    firstName: dto.firstName,
                    lastName: dto.lastName,
                    email: dto.email ?? null,
                    phone: dto.phone ?? null,
                    contractType: dto.contractType,
                    startDate: new Date(dto.startDate),
                    endDate: dto.endDate ? new Date(dto.endDate) : null,
                    position: dto.position,
                    department: dto.department ?? null,
                    baseSalary: dto.baseSalary,
                    colacion: dto.colacion ?? 0,
                    movilizacion: dto.movilizacion ?? 0,
                    afpCode: dto.afpCode ?? 'CAPITAL',
                    afpRate,
                    healthSystem: dto.healthSystem ?? 'FONASA',
                    healthRate: dto.healthRate ?? 0.07,
                    mutualRate: dto.mutualRate ?? 0.0093,
                    status: 'ACTIVE',
                },
            });
        }, schemaName);
    }
    async update(id, companyId, dto) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.employee.update({
                where: { id },
                data: {
                    baseSalary: dto.baseSalary,
                    colacion: dto.colacion,
                    movilizacion: dto.movilizacion,
                    position: dto.position,
                    department: dto.department,
                    afpCode: dto.afpCode,
                    afpRate: dto.afpRate,
                    healthSystem: dto.healthSystem,
                    healthRate: dto.healthRate,
                    mutualRate: dto.mutualRate,
                    projectId: dto.projectId,
                    costCenterId: dto.costCenterId,
                },
            });
        }, schemaName);
    }
    async terminate(id, companyId, dto) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.employee.update({
                where: { id },
                data: {
                    status: 'TERMINATED',
                    terminationDate: new Date(dto.terminationDate),
                    terminationReason: dto.terminationReason,
                },
            });
        }, schemaName);
    }
};
exports.EmployeesController = EmployeesController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Lista empleados' }),
    __param(0, (0, common_1.Query)('companyId')),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('search')),
    __param(3, (0, common_1.Query)('contractType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], EmployeesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Detalle empleado' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Query)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], EmployeesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Contratar empleado' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [payroll_dto_1.CreateEmployeeDto]),
    __metadata("design:returntype", Promise)
], EmployeesController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar datos empleado' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Query)('companyId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], EmployeesController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/terminate'),
    (0, swagger_1.ApiOperation)({ summary: 'Finiquitar empleado' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Query)('companyId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, TerminateEmployeeDto]),
    __metadata("design:returntype", Promise)
], EmployeesController.prototype, "terminate", null);
exports.EmployeesController = EmployeesController = __decorate([
    (0, swagger_1.ApiTags)('Remuneraciones — Empleados'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    (0, common_1.Controller)('payroll/employees'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], EmployeesController);
//# sourceMappingURL=employees.controller.js.map