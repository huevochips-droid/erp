import { Module } from '@nestjs/common';
import { AccountsController } from './infrastructure/controllers/accounts.controller';
import { PeriodsController } from './infrastructure/controllers/periods.controller';
import { JournalEntriesController } from './infrastructure/controllers/journal-entries.controller';
import { ReportsController } from './infrastructure/controllers/reports.controller';
import { AccountingPostingService } from './application/services/accounting-posting.service';
import { ClosePeriodCommand } from './application/commands/close-period.command';
import { GetJournalEntriesQuery } from './application/queries/get-journal-entries.query';
import { GetAccountLedgerQuery } from './application/queries/get-account-ledger.query';
import { GetFinancialStatementsQuery } from './application/queries/get-financial-statements.query';

@Module({
  controllers: [
    AccountsController,
    PeriodsController,
    JournalEntriesController,
    ReportsController,
  ],
  providers: [
    AccountingPostingService,
    ClosePeriodCommand,
    GetJournalEntriesQuery,
    GetAccountLedgerQuery,
    GetFinancialStatementsQuery,
  ],
  exports: [AccountingPostingService],
})
export class AccountingModule {}
