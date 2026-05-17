import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtGuard } from '../../../../shared/auth/guards/jwt.guard';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';
import { CreateMaterialDto, UpdateMaterialDto } from '../../application/dtos/inventory.dto';

@ApiTags('inventory/materials')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('inventory/materials')
export class MaterialsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  list(
    @Query('companyId') companyId: string,
    @Query('search') search?: string,
    @Query('materialType') materialType?: string,
  ) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.material.findMany({
        where: {
          companyId,
          isActive: true,
          ...(materialType ? { materialType } : {}),
          ...(search
            ? {
                OR: [
                  { code: { contains: search, mode: 'insensitive' } },
                  { name: { contains: search, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        orderBy: { code: 'asc' },
      });
    }, schemaName);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Query('companyId') companyId: string) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.material.findFirst({ where: { id, companyId } });
    }, schemaName);
  }

  @Post()
  create(
    @Query('companyId') companyId: string,
    @Body() dto: CreateMaterialDto,
    @Query('userId') userId?: string,
  ) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.material.create({
        data: { companyId, createdBy: userId ?? null, ...dto },
      });
    }, schemaName);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Query('companyId') companyId: string,
    @Body() dto: UpdateMaterialDto,
  ) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.material.update({ where: { id }, data: { ...dto, updatedAt: new Date() } });
    }, schemaName);
  }

  @Delete(':id')
  deactivate(@Param('id') id: string, @Query('companyId') companyId: string) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.material.update({
        where: { id },
        data: { isActive: false, updatedAt: new Date() },
      });
    }, schemaName);
  }
}
