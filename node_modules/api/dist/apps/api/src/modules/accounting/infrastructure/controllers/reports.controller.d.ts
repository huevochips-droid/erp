import { GetFinancialStatementsQuery } from '../../application/queries/get-financial-statements.query';
import { GetAccountLedgerQuery } from '../../application/queries/get-account-ledger.query';
export declare class ReportsController {
    private readonly statements;
    private readonly ledger;
    constructor(statements: GetFinancialStatementsQuery, ledger: GetAccountLedgerQuery);
    trialBalance(companyId: string, periodId?: string, dateFrom?: string, dateTo?: string): Promise<import("../../application/queries/get-financial-statements.query").TrialBalance>;
    incomeStatement(companyId: string, periodId?: string, dateFrom?: string, dateTo?: string): Promise<import("../../application/queries/get-financial-statements.query").IncomeStatement>;
    balanceSheet(companyId: string, periodId?: string, dateFrom?: string, dateTo?: string): Promise<import("../../application/queries/get-financial-statements.query").BalanceSheet>;
    accountLedger(companyId: string, accountCode: string, periodId?: string, dateFrom?: string, dateTo?: string): Promise<import("../../application/queries/get-account-ledger.query").AccountLedgerDto>;
}
