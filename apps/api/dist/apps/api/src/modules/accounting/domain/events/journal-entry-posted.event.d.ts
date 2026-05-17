export declare class JournalEntryPostedEvent {
    readonly entryId: string;
    readonly companyId: string;
    readonly correlative: number;
    readonly originModule: string | null;
    readonly originDocumentId: string | null;
    readonly totalAmount: number;
    readonly schemaName: string;
    constructor(entryId: string, companyId: string, correlative: number, originModule: string | null, originDocumentId: string | null, totalAmount: number, schemaName: string);
}
