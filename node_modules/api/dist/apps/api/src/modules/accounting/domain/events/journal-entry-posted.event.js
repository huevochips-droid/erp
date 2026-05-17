"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JournalEntryPostedEvent = void 0;
class JournalEntryPostedEvent {
    constructor(entryId, companyId, correlative, originModule, originDocumentId, totalAmount, schemaName) {
        this.entryId = entryId;
        this.companyId = companyId;
        this.correlative = correlative;
        this.originModule = originModule;
        this.originDocumentId = originDocumentId;
        this.totalAmount = totalAmount;
        this.schemaName = schemaName;
    }
}
exports.JournalEntryPostedEvent = JournalEntryPostedEvent;
//# sourceMappingURL=journal-entry-posted.event.js.map