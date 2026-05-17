import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';

export interface ProjectsFilter {
  companyId: string;
  status?: string;
  projectType?: string;
  search?: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class GetProjectsQuery {
  constructor(private readonly prisma: PrismaService) {}

  async execute(filter: ProjectsFilter) {
    const schemaName = TenantContext.getSchemaName();
    const page = filter.page ?? 1;
    const limit = Math.min(filter.limit ?? 20, 100);
    const skip = (page - 1) * limit;

    return this.prisma.runInTenantSchema(async (tx) => {
      const where: any = { companyId: filter.companyId };
      if (filter.status) where.status = filter.status;
      if (filter.projectType) where.projectType = filter.projectType;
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

  async findOne(projectId: string, companyId: string) {
    const schemaName = TenantContext.getSchemaName();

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
}
