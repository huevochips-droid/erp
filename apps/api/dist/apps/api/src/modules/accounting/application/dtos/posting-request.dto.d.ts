export declare class PostingLineDto {
    accountCode: string;
    debit?: number;
    credit?: number;
    costCenterId?: string;
    projectId?: string;
    description?: string;
    externalReference?: string;
}
export declare class PostJournalEntryDto {
    companyId: string;
    branchId?: string;
    accountingDate: string;
    documentDate?: string;
    description: string;
    lines: PostingLineDto[];
}
