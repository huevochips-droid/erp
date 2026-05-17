import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { PostingLineDto } from '../dtos/posting-request.dto';
export interface PostingRequest {
    companyId: string;
    branchId?: string;
    accountingDate: string | Date;
    documentDate?: string | Date;
    description: string;
    originModule?: string;
    originDocumentId?: string;
    originDocumentType?: string;
    entryType?: string;
    lines: PostingLineDto[];
}
export declare class AccountingPostingService {
    private readonly prisma;
    private readonly events;
    private readonly logger;
    constructor(prisma: PrismaService, events: EventEmitter2);
    post(request: PostingRequest, userId: string, userName: string, ip?: string): Promise<{
        lines: ({
            account: {
                name: string;
                code: string;
            };
        } & {
            id: string;
            currency: string;
            companyId: string;
            description: string | null;
            periodId: string;
            debit: import("@prisma/client/runtime/library").Decimal;
            credit: import("@prisma/client/runtime/library").Decimal;
            costCenterId: string | null;
            projectId: string | null;
            externalReference: string | null;
            lineNumber: number;
            exchangeRate: import("@prisma/client/runtime/library").Decimal;
            accountId: string;
            journalEntryId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        status: string;
        companyId: string;
        branchId: string | null;
        description: string;
        periodId: string;
        correlative: number;
        entryType: string;
        accountingDate: Date;
        documentDate: Date | null;
        originModule: string | null;
        originDocumentId: string | null;
        originDocumentType: string | null;
        reversalOfEntryId: string | null;
        reversedByEntryId: string | null;
        createdBy: string;
        createdByName: string;
        createdByIp: string | null;
        postedAt: Date | null;
        postedBy: string | null;
    }>;
    reverse(entryId: string, companyId: string, reason: string, userId: string, userName: string, ip?: string): Promise<{
        lines: {
            id: string;
            currency: string;
            companyId: string;
            description: string | null;
            periodId: string;
            debit: import("@prisma/client/runtime/library").Decimal;
            credit: import("@prisma/client/runtime/library").Decimal;
            costCenterId: string | null;
            projectId: string | null;
            externalReference: string | null;
            lineNumber: number;
            exchangeRate: import("@prisma/client/runtime/library").Decimal;
            accountId: string;
            journalEntryId: string;
        }[];
    } & {
        id: string;
        createdAt: Date;
        status: string;
        companyId: string;
        branchId: string | null;
        description: string;
        periodId: string;
        correlative: number;
        entryType: string;
        accountingDate: Date;
        documentDate: Date | null;
        originModule: string | null;
        originDocumentId: string | null;
        originDocumentType: string | null;
        reversalOfEntryId: string | null;
        reversedByEntryId: string | null;
        createdBy: string;
        createdByName: string;
        createdByIp: string | null;
        postedAt: Date | null;
        postedBy: string | null;
    }>;
}
