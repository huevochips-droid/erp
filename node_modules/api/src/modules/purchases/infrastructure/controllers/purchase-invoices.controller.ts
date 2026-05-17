import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ParseUUIDPipe,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IsString, MinLength, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JwtGuard } from '../../../../shared/auth/guards/jwt.guard';
import { PurchaseInvoiceCommand } from '../../application/commands/purchase-invoice.command';
import { GetPurchaseInvoicesQuery } from '../../application/queries/get-purchase-invoices.query';
import {
  CreatePurchaseInvoiceDto,
  PostInvoiceDto,
  RegisterPaymentDto,
} from '../../application/dtos/purchase.dto';

class CancelInvoiceDto {
  @ApiProperty()
  @IsString()
  companyId: string;

  @ApiProperty({ example: 'Error en imputación de cuenta contable' })
  @IsString()
  @MinLength(10)
  reason: string;
}

@ApiTags('Compras — Facturas')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('purchases/invoices')
export class PurchaseInvoicesController {
  constructor(
    private readonly command: PurchaseInvoiceCommand,
    private readonly query: GetPurchaseInvoicesQuery,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Listado de facturas de compra con filtros' })
  async findAll(
    @Query('companyId') companyId: string,
    @Query('supplierId') supplierId?: string,
    @Query('status') status?: string,
    @Query('documentType') documentType?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('projectId') projectId?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    if (!companyId) throw new BadRequestException('companyId es requerido');

    return this.query.execute({
      companyId,
      supplierId,
      status,
      documentType,
      dateFrom,
      dateTo,
      projectId,
      search,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 50,
    });
  }

  @Get('supplier-balance/:supplierId')
  @ApiOperation({ summary: 'Saldo pendiente de pago por proveedor' })
  async supplierBalance(
    @Param('supplierId', ParseUUIDPipe) supplierId: string,
    @Query('companyId') companyId: string,
  ) {
    if (!companyId) throw new BadRequestException('companyId es requerido');
    return this.query.getSupplierBalance(companyId, supplierId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de factura' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
  ) {
    return this.query.findOne(id, companyId);
  }

  @Post()
  @ApiOperation({ summary: 'Ingresar factura de compra' })
  async create(@Body() dto: CreatePurchaseInvoiceDto, @Request() req: any) {
    return this.command.create(dto, req.user.sub, req.user.fullName);
  }

  @Post(':id/post')
  @ApiOperation({ summary: 'Contabilizar factura (genera asiento automático)' })
  async post(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PostInvoiceDto,
    @Request() req: any,
  ) {
    return this.command.post(
      id,
      dto.companyId,
      req.user.sub,
      req.user.fullName,
      req.ip,
    );
  }

  @Post(':id/pay')
  @ApiOperation({ summary: 'Registrar pago de factura' })
  async pay(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RegisterPaymentDto,
    @Request() req: any,
  ) {
    return this.command.registerPayment(
      id,
      dto.companyId,
      dto.paymentDate,
      dto.paymentReference,
      req.user.sub,
      req.user.fullName,
      req.ip,
    );
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Anular factura (reversa asiento si está contabilizada)' })
  async cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CancelInvoiceDto,
    @Request() req: any,
  ) {
    return this.command.cancel(
      id,
      dto.companyId,
      dto.reason,
      req.user.sub,
      req.user.fullName,
      req.ip,
    );
  }
}
