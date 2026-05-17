export class JournalEntryPostedEvent {
  constructor(
    public readonly entryId: string,
    public readonly companyId: string,
    public readonly correlative: number,
    public readonly originModule: string | null,
    public readonly originDocumentId: string | null,
    public readonly totalAmount: number,
    public readonly schemaName: string,
  ) {}
}
