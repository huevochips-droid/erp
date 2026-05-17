import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, Query, UseGuards, Req,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtGuard } from '../../../../shared/auth/guards/jwt.guard';
import { AccountDeterminationService } from '../../application/services/account-determination.service';
import { NumberRangeService } from '../../application/services/number-range.service';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';
import {
  UpsertAccountRuleDto,
  BulkSeedRulesDto,
  CreateDocumentClassDto,
  CreateMovementTypeDto,
} from '../../application/dtos/customizing.dto';

@ApiTags('customizing')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('customizing')
export class CustomizingController {
  constructor(
    private readonly adService: AccountDeterminationService,
    private readonly nrService: NumberRangeService,
    private readonly prisma: PrismaService,
  ) {}

  // ── Account Determination Rules ─────────────────────────────────

  @Get('account-rules')
  listRules(@Query('companyId') companyId: string) {
    return this.adService.listRules(companyId);
  }

  @Post('account-rules')
  upsertRule(
    @Query('companyId') companyId: string,
    @Body() dto: UpsertAccountRuleDto,
  ) {
    return this.adService.upsertRule(companyId, dto.module, dto.transactionType, dto.accountCode, dto.description);
  }

  @Post('account-rules/seed')
  seedRules(
    @Query('companyId') companyId: string,
    @Body() dto: BulkSeedRulesDto,
  ) {
    return this.adService.bulkSeed(companyId, dto.rules);
  }

  // ── Number Ranges ───────────────────────────────────────────────

  @Get('number-ranges')
  listRanges(@Query('companyId') companyId: string) {
    return this.nrService.listByCompany(companyId);
  }

  // ── Document Classes ────────────────────────────────────────────

  @Get('document-classes')
  listDocClasses(@Query('companyId') companyId: string) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.documentClass.findMany({
        where: { companyId },
        include: { numberRanges: true },
        orderBy: { code: 'asc' },
      });
    }, schemaName);
  }

  @Post('document-classes')
  createDocClass(
    @Query('companyId') companyId: string,
    @Body() dto: CreateDocumentClassDto,
  ) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.documentClass.create({
        data: { companyId, ...dto },
      });
    }, schemaName);
  }

  // ── Movement Type Configs ───────────────────────────────────────

  @Get('movement-types')
  listMovementTypes(@Query('companyId') companyId: string) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.movementTypeConfig.findMany({
        where: { companyId },
        orderBy: { code: 'asc' },
      });
    }, schemaName);
  }

  @Get('company')
  getCompany(@Query('companyId') companyId: string) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.company.findUnique({
        where: { id: companyId },
        select: { id: true, businessName: true, template: true },
      });
    }, schemaName);
  }

  @Post('movement-types')
  createMovementType(
    @Query('companyId') companyId: string,
    @Body() dto: CreateMovementTypeDto,
  ) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.movementTypeConfig.create({
        data: { companyId, ...dto },
      });
    }, schemaName);
  }

  @Patch('movement-types/:id')
  updateMovementType(
    @Param('id') id: string,
    @Query('companyId') companyId: string,
    @Body() dto: Partial<CreateMovementTypeDto>,
  ) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.movementTypeConfig.update({
        where: { id },
        data: dto,
      });
    }, schemaName);
  }
}
