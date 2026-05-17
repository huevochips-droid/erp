import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtGuard } from '../../../../shared/auth/guards/jwt.guard';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';
import { CreateServiceMasterDto } from '../../application/dtos/inventory.dto';

@ApiTags('inventory/services')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('inventory/services')
export class ServiceMastersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  list(
    @Query('companyId') companyId: string,
    @Query('search') search?: string,
  ) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.serviceMaster.findMany({
        where: {
          companyId,
          isActive: true,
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

  @Post()
  create(@Query('companyId') companyId: string, @Body() dto: CreateServiceMasterDto) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.serviceMaster.create({ data: { companyId, ...dto } });
    }, schemaName);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Query('companyId') companyId: string,
    @Body() dto: Partial<CreateServiceMasterDto>,
  ) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.serviceMaster.update({
        where: { id },
        data: { ...dto, updatedAt: new Date() },
      });
    }, schemaName);
  }

  @Delete(':id')
  deactivate(@Param('id') id: string) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.serviceMaster.update({
        where: { id },
        data: { isActive: false, updatedAt: new Date() },
      });
    }, schemaName);
  }
}
