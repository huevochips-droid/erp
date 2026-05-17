import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';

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

@Injectable()
export class GetFinancialStatementsQuery {
  constructor(private readonly prisma: PrismaService) {}

  async getTrialBalance(filter: FinancialStatementFilter): Promise<TrialBalance> {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const { where, periodName, dateFrom, dateTo } = await this.buildFilter(
        tx,
        filter,
      );

      const lines = await tx.journalEntryLine.groupBy({
        by: ['accountId'],
        where: {
          companyId: filter.companyId,
          journalEntry: { ...where, status: 'POSTED' },
        },
        _sum: { debit: true, credit: true },
      });

      const accountIds = lines.map((l) => l.accountId);
      const accounts = await tx.account.findMany({
        where: { id: { in: accountIds } },
        orderBy: { code: 'asc' },
      });

      const accountMap = new Map(accounts.map((a) => [a.id, a]));

      const result = lines
        .map((l) => {
          const account = accountMap.get(l.accountId)!;
          const debit = Number(l._sum.debit ?? 0);
          const credit = Number(l._sum.credit ?? 0);
          return {
            code: account.code,
            name: account.name,
            accountType: account.accountType,
            totalDebit: debit,
            totalCredit: credit,
            balance: debit - credit,
          };
        })
        .sort((a, b) => a.code.localeCompare(b.code));

      const totalDebit = result.reduce((s, l) => s + l.totalDebit, 0);
      const totalCredit = result.reduce((s, l) => s + l.totalCredit, 0);

      return {
        periodName,
        lines: result,
        totalDebit,
        totalCredit,
        isBalanced: Math.abs(totalDebit - totalCredit) < 0.01,
      };
    }, schemaName);
  }

  async getIncomeStatement(
    filter: FinancialStatementFilter,
  ): Promise<IncomeStatement> {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const { where, periodName, dateFrom, dateTo } = await this.buildFilter(
        tx,
        filter,
      );

      // Ingresos = tipo INCOME (código 4.x)
      // Gastos = tipo EXPENSE (código 5.x)
      const balances = await this.getAccountBalances(
        tx,
        filter.companyId,
        where,
        ['INCOME', 'EXPENSE'],
      );

      const revenueAccounts = balances.filter(
        (a) => a.accountType === 'INCOME',
      );
      const expenseAccounts = balances.filter(
        (a) => a.accountType === 'EXPENSE',
      );

      const revenue = this.buildHierarchy(revenueAccounts);
      const expenses = this.buildHierarchy(expenseAccounts);

      // Ingresos tienen saldo acreedor (credit > debit)
      const totalRevenue = revenueAccounts.reduce(
        (s, a) => s + (a.credit - a.debit),
        0,
      );
      // Gastos tienen saldo deudor (debit > credit)
      const totalExpenses = expenseAccounts.reduce(
        (s, a) => s + (a.debit - a.credit),
        0,
      );

      return {
        periodName,
        dateFrom,
        dateTo,
        revenue,
        expenses,
        totalRevenue,
        totalExpenses,
        netIncome: totalRevenue - totalExpenses,
      };
    }, schemaName);
  }

  async getBalanceSheet(filter: FinancialStatementFilter): Promise<BalanceSheet> {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const { where, periodName, dateTo } = await this.buildFilter(tx, filter);

      // Balance acumulado desde el inicio (no solo el período)
      const allTimeWhere = {
        accountingDate: { lte: dateTo },
      };

      const balances = await this.getAccountBalances(
        tx,
        filter.companyId,
        allTimeWhere,
        ['ASSET', 'LIABILITY', 'EQUITY', 'INCOME', 'EXPENSE'],
      );

      const assets = this.buildHierarchy(
        balances.filter((a) => a.accountType === 'ASSET'),
      );
      const liabilities = this.buildHierarchy(
        balances.filter((a) => a.accountType === 'LIABILITY'),
      );

      // Patrimonio + resultados del ejercicio
      const equityAccounts = balances.filter((a) => a.accountType === 'EQUITY');
      const incomeAccounts = balances.filter((a) => a.accountType === 'INCOME');
      const expenseAccounts = balances.filter((a) => a.accountType === 'EXPENSE');

      const netIncome =
        incomeAccounts.reduce((s, a) => s + (a.credit - a.debit), 0) -
        expenseAccounts.reduce((s, a) => s + (a.debit - a.credit), 0);

      const equity = this.buildHierarchy(equityAccounts);

      // Activos = saldo deudor (debit - credit)
      const totalAssets = balances
        .filter((a) => a.accountType === 'ASSET')
        .reduce((s, a) => s + (a.debit - a.credit), 0);

      // Pasivo + Patrimonio = saldo acreedor (credit - debit)
      const totalLiabilities = balances
        .filter((a) => a.accountType === 'LIABILITY')
        .reduce((s, a) => s + (a.credit - a.debit), 0);

      const totalEquity = balances
        .filter((a) => a.accountType === 'EQUITY')
        .reduce((s, a) => s + (a.credit - a.debit), 0);

      const totalLiabilitiesAndEquity = totalLiabilities + totalEquity + netIncome;

      return {
        periodName,
        asOf: dateTo,
        assets,
        liabilities,
        equity,
        totalAssets,
        totalLiabilitiesAndEquity,
        isBalanced: Math.abs(totalAssets - totalLiabilitiesAndEquity) < 1,
      };
    }, schemaName);
  }

  private async buildFilter(
    tx: any,
    filter: FinancialStatementFilter,
  ): Promise<{ where: any; periodName: string; dateFrom: Date; dateTo: Date }> {
    let dateFrom: Date;
    let dateTo: Date;
    let periodName: string;

    if (filter.periodId) {
      const period = await tx.accountingPeriod.findFirst({
        where: { id: filter.periodId, companyId: filter.companyId },
      });
      if (!period) throw new BadRequestException('Período no encontrado');
      dateFrom = period.startDate;
      dateTo = period.endDate;
      periodName = period.name;
    } else if (filter.dateFrom && filter.dateTo) {
      dateFrom = new Date(filter.dateFrom);
      dateTo = new Date(filter.dateTo);
      periodName = `${filter.dateFrom} al ${filter.dateTo}`;
    } else {
      throw new BadRequestException(
        'Debe especificar periodId o rango de fechas (dateFrom + dateTo)',
      );
    }

    return {
      where: {
        accountingDate: { gte: dateFrom, lte: dateTo },
      },
      periodName,
      dateFrom,
      dateTo,
    };
  }

  private async getAccountBalances(
    tx: any,
    companyId: string,
    entryWhere: any,
    types: string[],
  ) {
    const lines = await tx.journalEntryLine.groupBy({
      by: ['accountId'],
      where: {
        companyId,
        journalEntry: { ...entryWhere, status: 'POSTED' },
      },
      _sum: { debit: true, credit: true },
    });

    const accountIds = lines.map((l: any) => l.accountId);
    const accounts = await tx.account.findMany({
      where: {
        id: { in: accountIds },
        accountType: { in: types },
      },
      orderBy: { code: 'asc' },
    });

    const accountMap = new Map(accounts.map((a: any) => [a.id, a]));

    return lines
      .filter((l: any) => accountMap.has(l.accountId))
      .map((l: any) => {
        const account = accountMap.get(l.accountId) as {
          id: string; code: string; name: string; accountType: string;
          level: number; parentId: string | null; isGroup: boolean;
        };
        return {
          id: account.id,
          code: account.code,
          name: account.name,
          accountType: account.accountType,
          level: account.level,
          parentId: account.parentId,
          isGroup: account.isGroup,
          debit: Number(l._sum.debit ?? 0),
          credit: Number(l._sum.credit ?? 0),
        };
      });
  }

  private buildHierarchy(
    accounts: any[],
    parentId: string | null = null,
    level = 1,
  ): StatementLine[] {
    return accounts
      .filter((a) => a.parentId === parentId)
      .map((a) => ({
        code: a.code,
        name: a.name,
        level: a.level,
        isGroup: a.isGroup,
        debit: a.debit,
        credit: a.credit,
        balance: a.debit - a.credit,
        children: this.buildHierarchy(accounts, a.id, level + 1),
      }));
  }
}
