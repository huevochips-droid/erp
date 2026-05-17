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
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtGuard } from '../../../../shared/auth/guards/jwt.guard';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';
import {
  CreateSupplierDto,
  UpdateSupplierDto,
} from '../../application/dtos/purchase.dto';

@ApiTags('Compras — Proveedores')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('purchases/suppliers')
export class SuppliersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Lista proveedores' })
  async findAll(
    @Query('companyId') companyId: string,
    @Query('search') search?: string,
    @Query('isActive') isActive?: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const where: any = { companyId };
      if (isActive !== undefined) where.isActive = isActive === 'true';
      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { rut: { contains: search } },
          { tradeName: { contains: search, mode: 'insensitive' } },
        ];
      }

      return tx.supplier.findMany({
        where,
        orderBy: { name: 'asc' },
        select: {
          id: true,
          rut: true,
          name: true,
          tradeName: true,
          city: true,
          email: true,
          phone: true,
          paymentTerms: true,
          isActive: true,
          _count: { select: { purchaseInvoices: true } },
        },
      });
    }, schemaName);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle proveedor' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.supplier.findFirstOrThrow({ where: { id, companyId } });
    }, schemaName);
  }

  @Post()
  @ApiOperation({ summary: 'Crear proveedor' })
  async create(@Body() dto: CreateSupplierDto) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.supplier.create({
        data: {
          companyId: dto.companyId,
          rut: dto.rut,
          name: dto.name,
          tradeName: dto.tradeName ?? null,
          address: dto.address ?? null,
          city: dto.city ?? null,
          phone: dto.phone ?? null,
          email: dto.email ?? null,
          contactName: dto.contactName ?? null,
          paymentTerms: dto.paymentTerms ?? 30,
          notes: dto.notes ?? null,
        },
      });
    }, schemaName);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar proveedor' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
    @Body() dto: UpdateSupplierDto,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.supplier.update({ where: { id }, data: dto });
    }, schemaName);
  }
}
