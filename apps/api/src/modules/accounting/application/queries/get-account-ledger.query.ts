import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';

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

@Injectable()
export class GetAccountLedgerQuery {
  constructor(private readonly prisma: PrismaService) {}

  async execute(filter: LedgerFilter): Promise<AccountLedgerDto> {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const account = await tx.account.findFirst({
        where: { companyId: filter.companyId, code: filter.accountCode },
      });

      if (!account) {
        throw new NotFoundException(`Cuenta no encontrada: ${filter.accountCode}`);
      }

      const lineWhere: any = {
        companyId: filter.companyId,
        accountId: account.id,
        journalEntry: { status: 'POSTED' },
      };

      if (filter.periodId) lineWhere.periodId = filter.periodId;

      if (filter.dateFrom || filter.dateTo) {
        lineWhere.journalEntry = {
          ...lineWhere.journalEntry,
          accountingDate: {},
        };
        if (filter.dateFrom)
          lineWhere.journalEntry.accountingDate.gte = new Date(filter.dateFrom);
        if (filter.dateTo)
          lineWhere.journalEntry.accountingDate.lte = new Date(filter.dateTo);
      }

      const lines = await tx.journalEntryLine.findMany({
        where: lineWhere,
        orderBy: [
          { journalEntry: { accountingDate: 'asc' } },
          { journalEntry: { correlative: 'asc' } },
          { lineNumber: 'asc' },
        ],
        include: {
          journalEntry: {
            select: {
              correlative: true,
              accountingDate: true,
              description: true,
              originModule: true,
              id: true,
            },
          },
        },
      });

      let balance = 0;
      const movements: LedgerMovement[] = lines.map((l) => {
        const debit = Number(l.debit);
        const credit = Number(l.credit);
        // Para cuentas de activo/gasto el saldo aumenta con débito
        // Para cuentas de pasivo/patrimonio/ingreso aumenta con crédito
        balance += debit - credit;

        return {
          date: (l as any).journalEntry.accountingDate,
          correlative: (l as any).journalEntry.correlative,
          entryId: (l as any).journalEntry.id,
          description: l.description ?? (l as any).journalEntry.description,
          debit,
          credit,
          balance,
          originModule: (l as any).journalEntry.originModule,
        };
      });

      const totalDebit = movements.reduce((s, m) => s + m.debit, 0);
      const totalCredit = movements.reduce((s, m) => s + m.credit, 0);

      return {
        accountCode: account.code,
        accountName: account.name,
        accountType: account.accountType,
        openingBalance: 0,
        movements,
        totalDebit,
        totalCredit,
        closingBalance: totalDebit - totalCredit,
      };
    }, schemaName);
  }
}
