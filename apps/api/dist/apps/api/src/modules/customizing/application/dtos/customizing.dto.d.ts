export declare class UpsertAccountRuleDto {
    module: string;
    transactionType: string;
    accountCode: string;
    description?: string;
}
export declare class BulkSeedRulesDto {
    rules: UpsertAccountRuleDto[];
}
export declare class CreateDocumentClassDto {
    code: string;
    name: string;
    module: string;
    prefix?: string;
}
export declare class CreateNumberRangeDto {
    documentClassCode: string;
    year: number;
    rangeFrom?: number;
    rangeFrom2?: number;
    rangeTo?: number;
}
export declare class CreateMovementTypeDto {
    code: string;
    name: string;
    direction: string;
    valuationType?: string;
    autoPost?: boolean;
    reverseOf?: string;
}
