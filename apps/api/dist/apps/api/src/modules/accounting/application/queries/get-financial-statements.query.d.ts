import { PrismaService } from '../../../../shared/database/prisma.service';
export interface FinancialStatementFilter {
    companyId: string;
    periodId?: string;
    dateFrom?: string;
    dateTo?: string;
}
export interface StatementLine {
    code: string;
    name: string;
    level: number;
    isGroup: boolean;
    debit: number;
    credit: number;
    balance: number;
    children?: StatementLine[];
}
export interface BalanceSheet {
    periodName: string;
    asOf: Date;
    assets: StatementLine[];
    liabilities: StatementLine[];
    equity: StatementLine[];
    totalAssets: number;
    totalLiabilitiesAndEquity: number;
    isBalanced: boolean;
}
export interface IncomeStatement {
    periodName: string;
    dateFrom: Date;
    dateTo: Date;
    revenue: StatementLine[];
    expenses: StatementLine[];
    totalRevenue: number;
    totalExpenses: number;
    netIncome: number;
}
export interface TrialBalance {
    periodName: string;
    lines: {
        code: string;
        name: string;
        accountType: string;
        totalDebit: number;
        totalCredit: number;
        balance: number;
    }[];
    totalDebit: number;
    totalCredit: number;
    isBalanced: boolean;
}
export declare class GetFinancialStatementsQuery {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getTrialBalance(filter: FinancialStatementFilter): Promise<TrialBalance>;
    getIncomeStatement(filter: FinancialStatementFilter): Promise<IncomeStatement>;
    getBalanceSheet(filter: FinancialStatementFilter): Promise<BalanceSheet>;
    private buildFilter;
    private getAccountBalances;
    private buildHierarchy;
}
