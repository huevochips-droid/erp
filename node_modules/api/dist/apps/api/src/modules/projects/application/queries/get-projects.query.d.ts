import { PrismaService } from '../../../../shared/database/prisma.service';
export interface ProjectsFilter {
    companyId: string;
    status?: string;
    projectType?: string;
    search?: string;
    page?: number;
    limit?: number;
}
export declare class GetProjectsQuery {
    private readonly prisma;
    constructor(prisma: PrismaService);
    execute(filter: ProjectsFilter): Promise<{
        data: {
            contractAmount: number | null;
            budgetAmount: number | null;
            completionPercent: number;
            id: string;
            createdAt: Date;
            name: string;
            status: string;
            _count: {
                journalEntryLines: number;
                budgetLines: number;
            };
            startDate: Date | null;
            code: string;
            projectType: string;
            contractType: string;
            clientName: string | null;
            estimatedEndDate: Date | null;
            worksiteAddress: string | null;
            actualEndDate: Date | null;
        }[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOne(projectId: string, companyId: string): Promise<{
        budgetLines: ({
            account: {
                name: string;
                code: string;
                accountType: string;
            };
        } & {
            id: string;
            createdAt: Date;
            companyId: string;
            description: string;
            sortOrder: number;
            projectId: string;
            accountId: string;
            quantity: import("@prisma/client/runtime/library").Decimal;
            unitCost: import("@prisma/client/runtime/library").Decimal;
            phase: string | null;
            totalCost: import("@prisma/client/runtime/library").Decimal;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        status: string;
        companyId: string;
        startDate: Date | null;
        closedAt: Date | null;
        closedBy: string | null;
        code: string;
        notes: string | null;
        createdBy: string | null;
        createdByName: string | null;
        costCenterId: string | null;
        projectType: string;
        contractType: string;
        clientName: string | null;
        clientRut: string | null;
        contractAmount: import("@prisma/client/runtime/library").Decimal | null;
        estimatedEndDate: Date | null;
        worksiteAddress: string | null;
        completionPercent: import("@prisma/client/runtime/library").Decimal;
        budgetAmount: import("@prisma/client/runtime/library").Decimal | null;
        actualEndDate: Date | null;
    }>;
}
