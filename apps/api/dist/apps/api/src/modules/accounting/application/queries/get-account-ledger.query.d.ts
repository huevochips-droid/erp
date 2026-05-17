import { PrismaService } from '../../../../shared/database/prisma.service';
export interface LedgerFilter {
    companyId: string;
    accountCode: string;
    periodId?: string;
    dateFrom?: string;
    dateTo?: string;
}
export interface LedgerMovement {
    date: Date;
    correlative: number;
    entryId: string;
    description: string;
    debit: number;
    credit: number;
    balance: number;
    originModule: string | null;
}
export interface AccountLedgerDto {
    accountCode: string;
    accountName: string;
    accountType: string;
    openingBalance: number;
    movements: LedgerMovement[];
    totalDebit: number;
    totalCredit: number;
    closingBalance: number;
}
export declare class GetAccountLedgerQuery {
    private readonly prisma;
    constructor(prisma: PrismaService);
    execute(filter: LedgerFilter): Promise<AccountLedgerDto>;
}
