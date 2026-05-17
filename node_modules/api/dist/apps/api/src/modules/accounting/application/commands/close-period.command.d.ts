import { PrismaService } from '../../../../shared/database/prisma.service';
export declare class ClosePeriodCommand {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    execute(periodId: string, companyId: string, userId: string): Promise<{
        closed: boolean;
        draftCount: number;
    }>;
    reopen(periodId: string, companyId: string, userId: string, reason: string): Promise<void>;
}
