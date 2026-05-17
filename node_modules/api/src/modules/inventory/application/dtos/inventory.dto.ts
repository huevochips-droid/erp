import { IsString, IsOptional, IsBoolean, IsNumber, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateMaterialDto {
  @ApiProperty() @IsString() code: string;
  @ApiProperty() @IsString() name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() materialType?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() unitOfMeasure?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() purchaseUom?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() storageClass?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Type(() => Number) minStock?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Type(() => Number) maxStock?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Type(() => Number) reorderPoint?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Type(() => Number) standardCost?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() accountCode?: string;
}

export class UpdateMaterialDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() materialType?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() unitOfMeasure?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() storageClass?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Type(() => Number) minStock?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Type(() => Number) maxStock?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Type(() => Number) reorderPoint?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Type(() => Number) standardCost?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() accountCode?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}

export class CreateServiceMasterDto {
  @ApiProperty() @IsString() code: string;
  @ApiProperty() @IsString() name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() serviceType?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() unitOfMeasure?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Type(() => Number) standardPrice?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() taxCode?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() accountCode?: string;
}

export class CreateWarehouseDto {
  @ApiProperty() @IsString() code: string;
  @ApiProperty() @IsString() name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() address?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() warehouseType?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() branchId?: string;
}

export class CreateLogisticCenterDto {
  @ApiProperty() @IsString() code: string;
  @ApiProperty() @IsString() name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() address?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() region?: string;
}
