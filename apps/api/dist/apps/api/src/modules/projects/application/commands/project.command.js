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
var ProjectCommand_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProjectCommand = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
let ProjectCommand = ProjectCommand_1 = class ProjectCommand {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(ProjectCommand_1.name);
    }
    async create(dto, userId, userName) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const existing = await tx.project.findFirst({
                where: { companyId: dto.companyId, code: dto.code },
            });
            if (existing) {
                throw new common_1.BadRequestException(`Ya existe un proyecto con código "${dto.code}"`);
            }
            let budgetAmount = dto.contractAmount ?? 0;
            if (dto.budgetLines?.length) {
                budgetAmount = dto.budgetLines.reduce((sum, l) => sum + (l.quantity ?? 1) * l.unitCost, 0);
            }
            let accountMap = new Map();
            if (dto.budgetLines?.length) {
                const codes = [...new Set(dto.budgetLines.map((l) => l.accountCode))];
                const accounts = await tx.account.findMany({
                    where: { companyId: dto.companyId, code: { in: codes }, isActive: true },
                    select: { id: true, code: true },
                });
                accountMap = new Map(accounts.map((a) => [a.code, a.id]));
                for (const code of codes) {
                    if (!accountMap.has(code)) {
                        throw new common_1.BadRequestException(`Cuenta no encontrada en el plan: ${code}`);
                    }
                }
            }
            const project = await tx.project.create({
                data: {
                    companyId: dto.companyId,
                    costCenterId: dto.costCenterId ?? null,
                    code: dto.code,
                    name: dto.name,
                    projectType: dto.projectType,
                    contractType: dto.contractType,
                    clientName: dto.clientName ?? null,
                    clientRut: dto.clientRut ?? null,
                    contractAmount: dto.contractAmount ?? null,
                    budgetAmount,
                    startDate: dto.startDate ? new Date(dto.startDate) : null,
                    estimatedEndDate: dto.estimatedEndDate
                        ? new Date(dto.estimatedEndDate)
                        : null,
                    worksiteAddress: dto.worksiteAddress ?? null,
                    notes: dto.notes ?? null,
                    status: 'PLANNING',
                    completionPercent: 0,
                    createdBy: userId,
                    createdByName: userName,
                    budgetLines: dto.budgetLines?.length
                        ? {
                            create: dto.budgetLines.map((l, idx) => ({
                                companyId: dto.companyId,
                                accountId: accountMap.get(l.accountCode),
                                description: l.description,
                                quantity: l.quantity ?? 1,
                                unitCost: l.unitCost,
                                totalCost: (l.quantity ?? 1) * l.unitCost,
                                phase: l.phase ?? null,
                                sortOrder: l.sortOrder ?? idx,
                            })),
                        }
                        : undefined,
                },
                include: {
                    budgetLines: {
                        include: { account: { select: { code: true, name: true } } },
                        orderBy: { sortOrder: 'asc' },
                    },
                },
            });
            this.logger.log(`Proyecto "${project.code} — ${project.name}" creado por ${userName}`);
            return project;
        }, schemaName);
    }
    async update(projectId, companyId, dto, userId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const project = await tx.project.findFirst({
                where: { id: projectId, companyId },
            });
            if (!project)
                throw new common_1.NotFoundException('Proyecto no encontrado');
            if (project.status === 'COMPLETED' || project.status === 'CANCELLED') {
                throw new common_1.BadRequestException(`No se puede modificar un proyecto ${project.status}`);
            }
            return tx.project.update({
                where: { id: projectId },
                data: {
                    name: dto.name,
                    contractAmount: dto.contractAmount,
                    completionPercent: dto.completionPercent,
                    estimatedEndDate: dto.estimatedEndDate
                        ? new Date(dto.estimatedEndDate)
                        : undefined,
                    worksiteAddress: dto.worksiteAddress,
                    notes: dto.notes,
                    status: dto.status,
                },
            });
        }, schemaName);
    }
    async activate(projectId, companyId, userId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const project = await tx.project.findFirst({
                where: { id: projectId, companyId },
            });
            if (!project)
                throw new common_1.NotFoundException('Proyecto no encontrado');
            if (project.status !== 'PLANNING' && project.status !== 'ON_HOLD') {
                throw new common_1.BadRequestException(`Solo se pueden activar proyectos en PLANNING u ON_HOLD (estado: ${project.status})`);
            }
            return tx.project.update({
                where: { id: projectId },
                data: {
                    status: 'ACTIVE',
                    startDate: project.startDate ?? new Date(),
                },
            });
        }, schemaName);
    }
    async complete(projectId, companyId, userId, actualEndDate) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const project = await tx.project.findFirst({
                where: { id: projectId, companyId },
            });
            if (!project)
                throw new common_1.NotFoundException('Proyecto no encontrado');
            if (project.status !== 'ACTIVE') {
                throw new common_1.BadRequestException('Solo se pueden cerrar proyectos ACTIVOS');
            }
            return tx.project.update({
                where: { id: projectId },
                data: {
                    status: 'COMPLETED',
                    completionPercent: 100,
                    actualEndDate: actualEndDate ? new Date(actualEndDate) : new Date(),
                    closedAt: new Date(),
                    closedBy: userId,
                },
            });
        }, schemaName);
    }
    async cancel(projectId, companyId, userId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const project = await tx.project.findFirst({
                where: { id: projectId, companyId },
            });
            if (!project)
                throw new common_1.NotFoundException('Proyecto no encontrado');
            if (project.status === 'COMPLETED' || project.status === 'CANCELLED') {
                throw new common_1.BadRequestException(`Proyecto ya está ${project.status}`);
            }
            return tx.project.update({
                where: { id: projectId },
                data: {
                    status: 'CANCELLED',
                    closedAt: new Date(),
                    closedBy: userId,
                },
            });
        }, schemaName);
    }
};
exports.ProjectCommand = ProjectCommand;
exports.ProjectCommand = ProjectCommand = ProjectCommand_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProjectCommand);
//# sourceMappingURL=project.command.js.map