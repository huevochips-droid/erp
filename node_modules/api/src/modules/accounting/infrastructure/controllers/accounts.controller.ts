import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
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
import { JwtGuard } from '../../../../shared/auth/guards/jwt.guard';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsEnum,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

class CreateAccountDto {
  @ApiProperty({ example: '1.1.01.001' })
  @IsString()
  code: string;

  @ApiProperty({ example: 'Caja Pesos' })
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  parentId?: string;

  @ApiProperty({ enum: ['ASSET', 'LIABILITY', 'EQUITY', 'INCOME', 'EXPENSE'] })
  @IsEnum(['ASSET', 'LIABILITY', 'EQUITY', 'INCOME', 'EXPENSE'])
  accountType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isGroup?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  allowsCostCenter?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  allowsProject?: boolean;
}

class UpdateAccountDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  allowsCostCenter?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  allowsProject?: boolean;
}

@ApiTags('Contabilidad — Plan de Cuentas')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('accounting/accounts')
export class AccountsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Lista plan de cuentas' })
  async findAll(
    @Query('companyId') companyId: string,
    @Query('type') type?: string,
    @Query('isActive') isActive?: string,
    @Query('search') search?: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const where: any = { companyId };
      if (type) where.accountType = type;
      if (isActive !== undefined) where.isActive = isActive === 'true';
      if (search) {
        where.OR = [
          { code: { contains: search, mode: 'insensitive' } },
          { name: { contains: search, mode: 'insensitive' } },
        ];
      }

      return tx.account.findMany({
        where,
        orderBy: { code: 'asc' },
        select: {
          id: true,
          code: true,
          name: true,
          accountType: true,
          level: true,
          isGroup: true,
          isActive: true,
          parentId: true,
          allowsCostCenter: true,
          allowsProject: true,
          description: true,
        },
      });
    }, schemaName);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de cuenta' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.account.findFirstOrThrow({
        where: { id, companyId },
      });
    }, schemaName);
  }

  @Post()
  @ApiOperation({ summary: 'Crear cuenta contable' })
  async create(
    @Body() dto: CreateAccountDto,
    @Query('companyId') companyId: string,
    @Request() req: any,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      // Derivar nivel del código (ej: 1.1.01.001 = nivel 4)
      const level = dto.code.split('.').length;

      return tx.account.create({
        data: {
          companyId,
          code: dto.code,
          name: dto.name,
          parentId: dto.parentId ?? null,
          accountType: dto.accountType,
          level,
          isGroup: dto.isGroup ?? false,
          isActive: true,
          description: dto.description ?? null,
          allowsCostCenter: dto.allowsCostCenter ?? false,
          allowsProject: dto.allowsProject ?? false,
        },
      });
    }, schemaName);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar cuenta contable' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
    @Body() dto: UpdateAccountDto,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.account.update({
        where: { id },
        data: dto,
      });
    }, schemaName);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Inactivar cuenta (soft delete)' })
  async deactivate(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    await this.prisma.runInTenantSchema(async (tx) => {
      await tx.account.update({
        where: { id },
        data: { isActive: false },
      });
    }, schemaName);
  }
}
