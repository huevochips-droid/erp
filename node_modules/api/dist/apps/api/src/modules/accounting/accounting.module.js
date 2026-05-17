"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccountingModule = void 0;
const common_1 = require("@nestjs/common");
const accounts_controller_1 = require("./infrastructure/controllers/accounts.controller");
const periods_controller_1 = require("./infrastructure/controllers/periods.controller");
const journal_entries_controller_1 = require("./infrastructure/controllers/journal-entries.controller");
const reports_controller_1 = require("./infrastructure/controllers/reports.controller");
const accounting_posting_service_1 = require("./application/services/accounting-posting.service");
const close_period_command_1 = require("./application/commands/close-period.command");
const get_journal_entries_query_1 = require("./application/queries/get-journal-entries.query");
const get_account_ledger_query_1 = require("./application/queries/get-account-ledger.query");
const get_financial_statements_query_1 = require("./application/queries/get-financial-statements.query");
let AccountingModule = class AccountingModule {
};
exports.AccountingModule = AccountingModule;
exports.AccountingModule = AccountingModule = __decorate([
    (0, common_1.Module)({
        controllers: [
            accounts_controller_1.AccountsController,
            periods_controller_1.PeriodsController,
            journal_entries_controller_1.JournalEntriesController,
            reports_controller_1.ReportsController,
        ],
        providers: [
            accounting_posting_service_1.AccountingPostingService,
            close_period_command_1.ClosePeriodCommand,
            get_journal_entries_query_1.GetJournalEntriesQuery,
            get_account_ledger_query_1.GetAccountLedgerQuery,
            get_financial_statements_query_1.GetFinancialStatementsQuery,
        ],
        exports: [accounting_posting_service_1.AccountingPostingService],
    })
], AccountingModule);
//# sourceMappingURL=accounting.module.js.map