import {
  IsString,
  IsOptional,
  IsDateString,
  IsNumber,
  IsEnum,
  IsBoolean,
  IsArray,
  ValidateNested,
  ArrayMinSize,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSupplierDto {
  @ApiProperty()
  @IsString()
  companyId: string;

  @ApiProperty({ example: '76.543.210-K' })
  @IsString()
  rut: string;

  @ApiProperty({ example: 'Ferretería Industrial SpA' })
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tradeName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contactName?: string;

  @ApiPropertyOptional({ example: 30, description: 'Días plazo de pago' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  paymentTerms?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateSupplierDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tradeName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contactName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  paymentTerms?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class InvoiceLineDto {
  @ApiProperty({ example: '5.1.01.001', description: 'Código de cuenta de gasto/costo' })
  @IsString()
  accountCode: string;

  @ApiProperty({ example: 'Cemento Portland 42.5 — 200 sacos' })
  @IsString()
  description: string;

  @ApiPropertyOptional({ example: 200 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0)
  quantity?: number;

  @ApiProperty({ example: 4200 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  unitPrice: number;

  @ApiPropertyOptional({ description: 'ID del proyecto a imputar' })
  @IsOptional()
  @IsString()
  projectId?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  taxable?: boolean;
}

export class CreatePurchaseInvoiceDto {
  @ApiProperty()
  @IsString()
  companyId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branchId?: string;

  @ApiProperty({ description: 'ID del proveedor' })
  @IsString()
  supplierId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  projectId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  costCenterId?: string;

  @ApiProperty({ enum: ['FACTURA', 'BOLETA', 'LIQUIDACION', 'NOTA_DEBITO', 'NOTA_CREDITO'] })
  @IsEnum(['FACTURA', 'BOLETA', 'LIQUIDACION', 'NOTA_DEBITO', 'NOTA_CREDITO'])
  documentType: string;

  @ApiProperty({ example: '001234' })
  @IsString()
  folio: string;

  @ApiProperty({ example: '2024-05-15' })
  @IsDateString()
  invoiceDate: string;

  @ApiPropertyOptional({ example: '2024-06-15' })
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiPropertyOptional({ example: '2024-05-16' })
  @IsOptional()
  @IsDateString()
  receptionDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ type: [InvoiceLineDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @Type(() => InvoiceLineDto)
  lines: InvoiceLineDto[];
}

export class PostInvoiceDto {
  @ApiProperty()
  @IsString()
  companyId: string;
}

export class RegisterPaymentDto {
  @ApiProperty()
  @IsString()
  companyId: string;

  @ApiProperty({ example: '2024-06-15' })
  @IsDateString()
  paymentDate: string;

  @ApiPropertyOptional({ example: 'TRF-202406-001' })
  @IsOptional()
  @IsString()
  paymentReference?: string;
}
