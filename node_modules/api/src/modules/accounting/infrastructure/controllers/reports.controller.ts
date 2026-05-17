import {
  Controller,
  Get,
  Query,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtGuard } from '../../../../shared/auth/guards/jwt.guard';
import { GetFinancialStatementsQuery } from '../../application/queries/get-financial-statements.query';
import { GetAccountLedgerQuery } from '../../application/queries/get-account-ledger.query';

@ApiTags('Contabilidad — Reportes')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('accounting/reports')
export class ReportsController {
  constructor(
    private readonly statements: GetFinancialStatementsQuery,
    private readonly ledger: GetAccountLedgerQuery,
  ) {}

  @Get('trial-balance')
  @ApiOperation({ summary: 'Balance de Comprobación (Balanza de Sumas y Saldos)' })
  async trialBalance(
    @Query('companyId') companyId: string,
    @Query('periodId') periodId?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    if (!companyId) throw new BadRequestException('companyId es requerido');

    return this.statements.getTrialBalance({
      companyId,
      periodId,
      dateFrom,
      dateTo,
    });
  }

  @Get('income-statement')
  @ApiOperation({ summary: 'Estado de Resultados' })
  async incomeStatement(
    @Query('companyId') companyId: string,
    @Query('periodId') periodId?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    if (!companyId) throw new BadRequestException('companyId es requerido');

    return this.statements.getIncomeStatement({
      companyId,
      periodId,
      dateFrom,
      dateTo,
    });
  }

  @Get('balance-sheet')
  @ApiOperation({ summary: 'Balance General (Estado de Situación Financiera)' })
  async balanceSheet(
    @Query('companyId') companyId: string,
    @Query('periodId') periodId?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    if (!companyId) throw new BadRequestException('companyId es requerido');

    return this.statements.getBalanceSheet({
      companyId,
      periodId,
      dateFrom,
      dateTo,
    });
  }

  @Get('account-ledger')
  @ApiOperation({ summary: 'Libro Mayor — movimientos por cuenta' })
  async accountLedger(
    @Query('companyId') companyId: string,
    @Query('accountCode') accountCode: string,
    @Query('periodId') periodId?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    if (!companyId) throw new BadRequestException('companyId es requerido');
    if (!accountCode) throw new BadRequestException('accountCode es requerido');

    return this.ledger.execute({
      companyId,
      accountCode,
      periodId,
      dateFrom,
      dateTo,
    });
  }
}
