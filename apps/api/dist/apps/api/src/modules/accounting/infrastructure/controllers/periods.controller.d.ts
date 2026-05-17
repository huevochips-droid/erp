import { PrismaService } from '../../../../shared/database/prisma.service';
import { ClosePeriodCommand } from '../../application/commands/close-period.command';
declare class CreatePeriodDto {
    name: string;
    startDate: string;
    endDate: string;
    companyId: string;
}
declare class ClosePeriodDto {
    companyId: string;
}
declare class ReopenPeriodDto {
    companyId: string;
    reason: string;
}
export declare class PeriodsController {
    private readonly prisma;
    private readonly closePeriod;
    constructor(prisma: PrismaService, closePeriod: ClosePeriodCommand);
    findAll(companyId: string, status?: string): Promise<{
        id: string;
        name: string;
        status: string;
        _count: {
            journalEntries: number;
        };
        startDate: Date;
        endDate: Date;
        openedAt: Date | null;
        openedBy: string | null;
        closedAt: Date | null;
        closedBy: string | null;
    }[]>;
    findOne(id: string, companyId: string): Promise<{
        stats: (import(".prisma/client").Prisma.PickEnumerable<import(".prisma/client").Prisma.JournalEntryGroupByOutputType, "status"[]> & {
            _count: number;
            _sum: {
                [x: string]: never;
            };
        })[];
        id: string;
        createdAt: Date;
        name: string;
        status: string;
        companyId: string;
        year: number;
        month: number;
        startDate: Date;
        endDate: Date;
        openedAt: Date | null;
        openedBy: string | null;
        closedAt: Date | null;
        closedBy: string | null;
        lockedAt: Date | null;
        lockedBy: string | null;
    }>;
    create(dto: CreatePeriodDto, req: any): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        status: string;
        companyId: string;
        year: number;
        month: number;
        startDate: Date;
        endDate: Date;
        openedAt: Date | null;
        openedBy: string | null;
        closedAt: Date | null;
        closedBy: string | null;
        lockedAt: Date | null;
        lockedBy: string | null;
    }>;
    close(id: string, dto: ClosePeriodDto, req: any): Promise<{
        closed: boolean;
        draftCount: number;
    }>;
    reopen(id: string, dto: ReopenPeriodDto, req: any): Promise<void>;
}
export {};
