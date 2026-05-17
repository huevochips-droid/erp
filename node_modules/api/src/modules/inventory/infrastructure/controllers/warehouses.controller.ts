import {
  Controller, Get, Post, Patch,
  Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtGuard } from '../../../../shared/auth/guards/jwt.guard';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';
import { CreateWarehouseDto, CreateLogisticCenterDto } from '../../application/dtos/inventory.dto';

@ApiTags('inventory/warehouses')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('inventory/warehouses')
export class WarehousesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  list(@Query('companyId') companyId: string) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.warehouse.findMany({
        where: { companyId },
        orderBy: { code: 'asc' },
      });
    }, schemaName);
  }

  @Post()
  create(@Query('companyId') companyId: string, @Body() dto: CreateWarehouseDto) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.warehouse.create({ data: { companyId, ...dto } });
    }, schemaName);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: Partial<CreateWarehouseDto> & { isActive?: boolean },
  ) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.warehouse.update({ where: { id }, data: dto });
    }, schemaName);
  }
}

@ApiTags('inventory/logistic-centers')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('inventory/logistic-centers')
export class LogisticCentersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  list(@Query('companyId') companyId: string) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.logisticCenter.findMany({ where: { companyId }, orderBy: { code: 'asc' } });
    }, schemaName);
  }

  @Post()
  create(@Query('companyId') companyId: string, @Body() dto: CreateLogisticCenterDto) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.logisticCenter.create({ data: { companyId, ...dto } });
    }, schemaName);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: Partial<CreateLogisticCenterDto> & { isActive?: boolean },
  ) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.logisticCenter.update({ where: { id }, data: dto });
    }, schemaName);
  }
}
