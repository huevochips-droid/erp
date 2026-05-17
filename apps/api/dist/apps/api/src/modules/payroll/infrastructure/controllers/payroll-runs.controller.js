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
exports.PayrollRunsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const swagger_2 = require("@nestjs/swagger");
const jwt_guard_1 = require("../../../../shared/auth/guards/jwt.guard");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
const payroll_run_command_1 = require("../../application/commands/payroll-run.command");
const payroll_dto_1 = require("../../application/dtos/payroll.dto");
class CloseRunDto {
}
__decorate([
    (0, swagger_2.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CloseRunDto.prototype, "companyId", void 0);
let PayrollRunsController = class PayrollRunsController {
    constructor(command, prisma) {
        this.command = command;
        this.prisma = prisma;
    }
    async findAll(companyId, year) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const where = { companyId };
            if (year)
                where.year = parseInt(year, 10);
            return tx.payrollRun.findMany({
                where,
                orderBy: [{ year: 'desc' }, { month: 'desc' }],
                select: {
                    id: true,
                    year: true,
                    month: true,
                    name: true,
                    status: true,
                    totalGross: true,
                    totalNet: true,
                    totalEmployer: true,
                    employeeCount: true,
                    postedAt: true,
                    createdAt: true,
                },
            });
        }, schemaName);
    }
    async findOne(id, companyId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.payrollRun.findFirstOrThrow({
                where: { id, companyId },
                include: {
                    entries: {
                        include: {
                            employee: {
                                select: {
                                    rut: true,
                                    firstName: true,
                                    lastName: true,
                                    position: true,
                                    department: true,
                                    afpCode: true,
                                    healthSystem: true,
                                },
                            },
                        },
                        orderBy: { employee: { lastName: 'asc' } },
                    },
                },
            });
        }, schemaName);
    }
    async create(dto, req) {
        return this.command.create(dto, req.user.sub, req.user.fullName);
    }
    async process(id, dto, req) {
        return this.command.process(id, dto, req.user.sub);
    }
    async post(id, dto, req) {
        return this.command.post(id, dto, req.user.sub, req.user.fullName, req.ip);
    }
    async close(id, dto, req) {
        return this.command.close(id, dto.companyId, req.user.sub);
    }
};
exports.PayrollRunsController = PayrollRunsController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Lista procesos de remuneraciones' }),
    __param(0, (0, common_1.Query)('companyId')),
    __param(1, (0, common_1.Query)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], PayrollRunsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Detalle proceso con liquidaciones individuales' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Query)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], PayrollRunsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Crear proceso mensual de remuneraciones' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [payroll_dto_1.CreatePayrollRunDto, Object]),
    __metadata("design:returntype", Promise)
], PayrollRunsController.prototype, "create", null);
__decorate([
    (0, common_1.Post)(':id/process'),
    (0, swagger_1.ApiOperation)({ summary: 'Calcular liquidaciones (puede re-ejecutarse en DRAFT)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, payroll_dto_1.ProcessPayrollRunDto, Object]),
    __metadata("design:returntype", Promise)
], PayrollRunsController.prototype, "process", null);
__decorate([
    (0, common_1.Post)(':id/post'),
    (0, swagger_1.ApiOperation)({ summary: 'Contabilizar proceso — genera asiento automático' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, payroll_dto_1.PostPayrollRunDto, Object]),
    __metadata("design:returntype", Promise)
], PayrollRunsController.prototype, "post", null);
__decorate([
    (0, common_1.Post)(':id/close'),
    (0, swagger_1.ApiOperation)({ summary: 'Cerrar proceso (POSTED → CLOSED)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CloseRunDto, Object]),
    __metadata("design:returntype", Promise)
], PayrollRunsController.prototype, "close", null);
exports.PayrollRunsController = PayrollRunsController = __decorate([
    (0, swagger_1.ApiTags)('Remuneraciones — Procesos'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    (0, common_1.Controller)('payroll/runs'),
    __metadata("design:paramtypes", [payroll_run_command_1.PayrollRunCommand,
        prisma_service_1.PrismaService])
], PayrollRunsController);
//# sourceMappingURL=payroll-runs.controller.js.map