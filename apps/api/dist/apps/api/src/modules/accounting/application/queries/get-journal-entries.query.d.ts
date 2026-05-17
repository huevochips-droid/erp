import { PrismaService } from '../../../../shared/database/prisma.service';
export interface JournalEntriesFilter {
    companyId: string;
    periodId?: string;
    dateFrom?: string;
    dateTo?: string;
    status?: string;
    originModule?: string;
    search?: string;
    page?: number;
    limit?: number;
}
export interface JournalEntryLine {
    lineNumber: number;
    accountCode: string;
    accountName: string;
    debit: number;
    credit: number;
    costCenterId: string | null;
    projectId: string | null;
    description: string | null;
    externalReference: string | null;
}
export interface JournalEntryDto {
    id: string;
    correlative: number;
    entryType: string;
    accountingDate: Date;
    documentDate: Date | null;
    description: string;
    status: string;
    originModule: string | null;
    originDocumentId: string | null;
    totalDebit: number;
    totalCredit: number;
    createdByName: string;
    postedAt: Date | null;
    reversalOfEntryId: string | null;
    reversedByEntryId: string | null;
    lines: JournalEntryLine[];
}
export interface PaginatedJournalEntries {
    data: JournalEntryDto[];
    total: number;
    page: number;
    limit: number;
    totalDebit: number;
    totalCredit: number;
}
export declare class GetJournalEntriesQuery {
    private readonly prisma;
    constructor(prisma: PrismaService);
    execute(filter: JournalEntriesFilter): Promise<PaginatedJournalEntries>;
}
