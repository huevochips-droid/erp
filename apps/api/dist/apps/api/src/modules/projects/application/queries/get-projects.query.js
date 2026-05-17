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
exports.GetProjectsQuery = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
let GetProjectsQuery = class GetProjectsQuery {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async execute(filter) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        const page = filter.page ?? 1;
        const limit = Math.min(filter.limit ?? 20, 100);
        const skip = (page - 1) * limit;
        return this.prisma.runInTenantSchema(async (tx) => {
            const where = { companyId: filter.companyId };
            if (filter.status)
                where.status = filter.status;
            if (filter.projectType)
                where.projectType = filter.projectType;
            if (filter.search) {
                where.OR = [
                    { code: { contains: filter.search, mode: 'insensitive' } },
                    { name: { contains: filter.search, mode: 'insensitive' } },
                    { clientName: { contains: filter.search, mode: 'insensitive' } },
                ];
            }
            const [projects, total] = await Promise.all([
                tx.project.findMany({
                    where,
                    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
                    skip,
                    take: limit,
                    select: {
                        id: true,
                        code: true,
                        name: true,
                        projectType: true,
                        contractType: true,
                        clientName: true,
                        contractAmount: true,
                        budgetAmount: true,
                        startDate: true,
                        estimatedEndDate: true,
                        actualEndDate: true,
                        status: true,
                        completionPercent: true,
                        worksiteAddress: true,
                        createdAt: true,
                        _count: { select: { budgetLines: true, journalEntryLines: true } },
                    },
                }),
                tx.project.count({ where }),
            ]);
            return {
                data: projects.map((p) => ({
                    ...p,
                    contractAmount: p.contractAmount ? Number(p.contractAmount) : null,
                    budgetAmount: p.budgetAmount ? Number(p.budgetAmount) : null,
                    completionPercent: Number(p.completionPercent),
                })),
                total,
                page,
                limit,
            };
        }, schemaName);
    }
    async findOne(projectId, companyId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.project.findFirstOrThrow({
                where: { id: projectId, companyId },
                include: {
                    budgetLines: {
                        orderBy: { sortOrder: 'asc' },
                        include: {
                            account: { select: { code: true, name: true, accountType: true } },
                        },
                    },
                },
            });
        }, schemaName);
    }
};
exports.GetProjectsQuery = GetProjectsQuery;
exports.GetProjectsQuery = GetProjectsQuery = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], GetProjectsQuery);
//# sourceMappingURL=get-projects.query.js.map