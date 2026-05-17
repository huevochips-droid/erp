import {
  IsString,
  IsDateString,
  IsOptional,
  IsArray,
  ValidateNested,
  IsNumber,
  Min,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PostingLineDto {
  @ApiProperty({ example: '5.1.02.001', description: 'Código de cuenta contable' })
  @IsString()
  accountCode: string;

  @ApiPropertyOptional({ example: 100000, description: 'Monto al Debe (0 si va al Haber)' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  debit?: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  credit?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  costCenterId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  projectId?: string;

  @ApiPropertyOptional({ example: 'Compra materiales OBR-001' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: '76.123.456-7 — Factura 001234' })
  @IsOptional()
  @IsString()
  externalReference?: string;
}

export class PostJournalEntryDto {
  @ApiProperty({ example: 'uuid-de-la-empresa' })
  @IsString()
  companyId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branchId?: string;

  @ApiProperty({ example: '2024-05-16' })
  @IsDateString()
  accountingDate: string;

  @ApiPropertyOptional({ example: '2024-05-15' })
  @IsOptional()
  @IsDateString()
  documentDate?: string;

  @ApiProperty({ example: 'Compra materiales construcción — Factura 001234' })
  @IsString()
  description: string;

  @ApiProperty({ type: [PostingLineDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(2)
  @Type(() => PostingLineDto)
  lines: PostingLineDto[];
}
