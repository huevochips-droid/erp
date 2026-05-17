import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IsString, IsDateString, IsOptional, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JwtGuard } from '../../../../shared/auth/guards/jwt.guard';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';
import { ClosePeriodCommand } from '../../application/commands/close-period.command';

class CreatePeriodDto {
  @ApiProperty({ example: 'Enero 2024' })
  @IsString()
  name: string;

  @ApiProperty({ example: '2024-01-01' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2024-01-31' })
  @IsDateString()
  endDate: string;

  @ApiProperty()
  @IsString()
  companyId: string;
}

class ClosePeriodDto {
  @ApiProperty()
  @IsString()
  companyId: string;
}

class ReopenPeriodDto {
  @ApiProperty()
  @IsString()
  companyId: string;

  @ApiProperty({ example: 'Corrección de asiento por error de digitación' })
  @IsString()
  @MinLength(10)
  reason: string;
}

@ApiTags('Contabilidad — Períodos')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('accounting/periods')
export class PeriodsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly closePeriod: ClosePeriodCommand,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Lista períodos contables' })
  async findAll(
    @Query('companyId') companyId: string,
    @Query('status') status?: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const where: any = { companyId };
      if (status) where.status = status;

      return tx.accountingPeriod.findMany({
        where,
        orderBy: { startDate: 'desc' },
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
          status: true,
          closedAt: true,
          closedBy: true,
          openedAt: true,
          openedBy: true,
          _count: { select: { journalEntries: true } },
        },
      });
    }, schemaName);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de período' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const period = await tx.accountingPeriod.findFirstOrThrow({
        where: { id, companyId },
      });

      const stats = await tx.journalEntry.groupBy({
        by: ['status'],
        where: { periodId: id, companyId },
        _count: true,
        _sum: { correlative: false } as any,
      });

      return { ...period, stats };
    }, schemaName);
  }

  @Post()
  @ApiOperation({ summary: 'Crear período contable' })
  async create(@Body() dto: CreatePeriodDto, @Request() req: any) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const start = new Date(dto.startDate);
      return tx.accountingPeriod.create({
        data: {
          companyId: dto.companyId,
          name: dto.name,
          year: start.getFullYear(),
          month: start.getMonth() + 1,
          startDate: start,
          endDate: new Date(dto.endDate),
          status: 'OPEN',
          openedAt: new Date(),
          openedBy: req.user.sub,
        },
      });
    }, schemaName);
  }

  @Post(':id/close')
  @ApiOperation({ summary: 'Cerrar período contable' })
  async close(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ClosePeriodDto,
    @Request() req: any,
  ) {
    return this.closePeriod.execute(id, dto.companyId, req.user.sub);
  }

  @Post(':id/reopen')
  @ApiOperation({ summary: 'Reabrir período contable (solo CERRADO)' })
  async reopen(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReopenPeriodDto,
    @Request() req: any,
  ) {
    return this.closePeriod.reopen(
      id,
      dto.companyId,
      req.user.sub,
      dto.reason,
    );
  }
}
