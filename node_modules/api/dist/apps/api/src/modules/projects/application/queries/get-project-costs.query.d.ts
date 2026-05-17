import { PrismaService } from '../../../../shared/database/prisma.service';
export interface ProjectCostSummary {
    projectId: string;
    projectCode: string;
    projectName: string;
    status: string;
    contractAmount: number;
    budgetAmount: number;
    actualCost: number;
    budgetVariance: number;
    budgetVariancePct: number;
    completionPercent: number;
    byAccount: {
        accountCode: string;
        accountName: string;
        budgeted: number;
        actual: number;
        variance: number;
        variancePct: number;
    }[];
    byPeriod: {
        year: number;
        month: number;
        cost: number;
    }[];
}
export declare class GetProjectCostsQuery {
    private readonly prisma;
    constructor(prisma: PrismaService);
    execute(projectId: string, companyId: string): Promise<ProjectCostSummary>;
}
