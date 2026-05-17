import { AccountingPostingService } from '../../application/services/accounting-posting.service';
import { GetJournalEntriesQuery } from '../../application/queries/get-journal-entries.query';
import { PostJournalEntryDto } from '../../application/dtos/posting-request.dto';
declare class ReverseEntryDto {
    companyId: string;
    reason: string;
}
export declare class JournalEntriesController {
    private readonly postingService;
    private readonly journalEntriesQuery;
    constructor(postingService: AccountingPostingService, journalEntriesQuery: GetJournalEntriesQuery);
    findAll(companyId: string, periodId?: string, dateFrom?: string, dateTo?: string, status?: string, originModule?: string, search?: string, page?: string, limit?: string): Promise<import("../../application/queries/get-journal-entries.query").PaginatedJournalEntries>;
    create(dto: PostJournalEntryDto, req: any): Promise<{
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
    reverse(id: string, dto: ReverseEntryDto, req: any): Promise<{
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
export {};
