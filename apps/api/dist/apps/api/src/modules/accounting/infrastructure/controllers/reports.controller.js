"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_guard_1 = require("../../../../shared/auth/guards/jwt.guard");
const get_financial_statements_query_1 = require("../../application/queries/get-financial-statements.query");
const get_account_ledger_query_1 = require("../../application/queries/get-account-ledger.query");
let ReportsController = class ReportsController {
    constructor(statements, ledger) {
        this.statements = statements;
        this.ledger = ledger;
    }
    async trialBalance(companyId, periodId, dateFrom, dateTo) {
        if (!companyId)
            throw new common_1.BadRequestException('companyId es requerido');
        return this.statements.getTrialBalance({
            companyId,
            periodId,
            dateFrom,
            dateTo,
        });
    }
    async incomeStatement(companyId, periodId, dateFrom, dateTo) {
        if (!companyId)
            throw new common_1.BadRequestException('companyId es requerido');
        return this.statements.getIncomeStatement({
            companyId,
            periodId,
            dateFrom,
            dateTo,
        });
    }
    async balanceSheet(companyId, periodId, dateFrom, dateTo) {
        if (!companyId)
            throw new common_1.BadRequestException('companyId es requerido');
        return this.statements.getBalanceSheet({
            companyId,
            periodId,
            dateFrom,
            dateTo,
        });
    }
    async accountLedger(companyId, accountCode, periodId, dateFrom, dateTo) {
        if (!companyId)
            throw new common_1.BadRequestException('companyId es requerido');
        if (!accountCode)
            throw new common_1.BadRequestException('accountCode es requerido');
        return this.ledger.execute({
            companyId,
            accountCode,
            periodId,
            dateFrom,
            dateTo,
        });
    }
};
exports.ReportsController = ReportsController;
__decorate([
    (0, common_1.Get)('trial-balance'),
    (0, swagger_1.ApiOperation)({ summary: 'Balance de Comprobación (Balanza de Sumas y Saldos)' }),
    __param(0, (0, common_1.Query)('companyId')),
    __param(1, (0, common_1.Query)('periodId')),
    __param(2, (0, common_1.Query)('dateFrom')),
    __param(3, (0, common_1.Query)('dateTo')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "trialBalance", null);
__decorate([
    (0, common_1.Get)('income-statement'),
    (0, swagger_1.ApiOperation)({ summary: 'Estado de Resultados' }),
    __param(0, (0, common_1.Query)('companyId')),
    __param(1, (0, common_1.Query)('periodId')),
    __param(2, (0, common_1.Query)('dateFrom')),
    __param(3, (0, common_1.Query)('dateTo')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "incomeStatement", null);
__decorate([
    (0, common_1.Get)('balance-sheet'),
    (0, swagger_1.ApiOperation)({ summary: 'Balance General (Estado de Situación Financiera)' }),
    __param(0, (0, common_1.Query)('companyId')),
    __param(1, (0, common_1.Query)('periodId')),
    __param(2, (0, common_1.Query)('dateFrom')),
    __param(3, (0, common_1.Query)('dateTo')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "balanceSheet", null);
__decorate([
    (0, common_1.Get)('account-ledger'),
    (0, swagger_1.ApiOperation)({ summary: 'Libro Mayor — movimientos por cuenta' }),
    __param(0, (0, common_1.Query)('companyId')),
    __param(1, (0, common_1.Query)('accountCode')),
    __param(2, (0, common_1.Query)('periodId')),
    __param(3, (0, common_1.Query)('dateFrom')),
    __param(4, (0, common_1.Query)('dateTo')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "accountLedger", null);
exports.ReportsController = ReportsController = __decorate([
    (0, swagger_1.ApiTags)('Contabilidad — Reportes'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    (0, common_1.Controller)('accounting/reports'),
    __metadata("design:paramtypes", [get_financial_statements_query_1.GetFinancialStatementsQuery,
        get_account_ledger_query_1.GetAccountLedgerQuery])
], ReportsController);
//# sourceMappingURL=reports.controller.js.map