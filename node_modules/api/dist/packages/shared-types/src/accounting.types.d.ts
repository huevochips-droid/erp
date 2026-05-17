export type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'INCOME' | 'EXPENSE' | 'COST';
export type AccountNature = 'DEBIT' | 'CREDIT';
export type PeriodStatus = 'OPENING' | 'OPEN' | 'CLOSED' | 'LOCKED';
export type EntryStatus = 'DRAFT' | 'POSTED' | 'REVERSED' | 'DELETED';
export type EntryType = 'MANUAL' | 'AUTOMATIC' | 'OPENING' | 'CLOSING' | 'REVERSAL';
export type OriginModule = 'PURCHASES' | 'SALES' | 'TREASURY' | 'PAYROLL' | 'PROJECTS' | 'MANUAL';
export interface PostingLineDto {
    accountCode: string;
    debit?: number;
    credit?: number;
    costCenterId?: string;
    projectId?: string;
    description?: string;
    externalReference?: string;
}
export interface PostingRequestDto {
    companyId: string;
    branchId?: string;
    accountingDate: string;
    documentDate?: string;
    description: string;
    originModule: OriginModule;
    originDocumentId: string;
    originDocumentType: string;
    lines: PostingLineDto[];
}
