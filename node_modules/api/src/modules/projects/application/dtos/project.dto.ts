import {
  IsString,
  IsOptional,
  IsDateString,
  IsNumber,
  IsEnum,
  Min,
  IsArray,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type ProjectStatus =
  | 'PLANNING'
  | 'ACTIVE'
  | 'ON_HOLD'
  | 'COMPLETED'
  | 'CANCELLED';

export type ProjectType =
  | 'OBRA_NUEVA'
  | 'REMODELACION'
  | 'MANTENCION'
  | 'CONSULTORIA'
  | 'OTRO';

export type ContractType =
  | 'SUMA_ALZADA'
  | 'PRECIO_UNITARIO'
  | 'ADMINISTRACION_DELEGADA'
  | 'MIXTO';

export class BudgetLineDto {
  @ApiProperty({ example: '5.1.01.001' })
  @IsString()
  accountCode: string;

  @ApiProperty({ example: 'Cemento y Hormigones' })
  @IsString()
  description: string;

  @ApiPropertyOptional({ example: 100 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0)
  quantity?: number;

  @ApiProperty({ example: 85000 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  unitCost: number;

  @ApiPropertyOptional({ example: 'Estructura' })
  @IsOptional()
  @IsString()
  phase?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsNumber()
  sortOrder?: number;
}

export class CreateProjectDto {
  @ApiProperty()
  @IsString()
  companyId: string;

  @ApiProperty({ example: 'OBR-2024-001' })
  @IsString()
  code: string;

  @ApiProperty({ example: 'Construcción Casa Habitación Los Andes' })
  @IsString()
  name: string;

  @ApiProperty({ enum: ['OBRA_NUEVA', 'REMODELACION', 'MANTENCION', 'CONSULTORIA', 'OTRO'] })
  @IsEnum(['OBRA_NUEVA', 'REMODELACION', 'MANTENCION', 'CONSULTORIA', 'OTRO'])
  projectType: ProjectType;

  @ApiProperty({ enum: ['SUMA_ALZADA', 'PRECIO_UNITARIO', 'ADMINISTRACION_DELEGADA', 'MIXTO'] })
  @IsEnum(['SUMA_ALZADA', 'PRECIO_UNITARIO', 'ADMINISTRACION_DELEGADA', 'MIXTO'])
  contractType: ContractType;

  @ApiPropertyOptional({ example: 'Constructora ABC SpA' })
  @IsOptional()
  @IsString()
  clientName?: string;

  @ApiPropertyOptional({ example: '76.123.456-7' })
  @IsOptional()
  @IsString()
  clientRut?: string;

  @ApiPropertyOptional({ example: 45000000 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  contractAmount?: number;

  @ApiPropertyOptional({ example: '2024-05-01' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ example: '2024-11-30' })
  @IsOptional()
  @IsDateString()
  estimatedEndDate?: string;

  @ApiPropertyOptional({ example: 'Av. Las Flores 1234, Los Andes' })
  @IsOptional()
  @IsString()
  worksiteAddress?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  costCenterId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ type: [BudgetLineDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BudgetLineDto)
  budgetLines?: BudgetLineDto[];
}

export class UpdateProjectDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  contractAmount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  completionPercent?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  estimatedEndDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  worksiteAddress?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ enum: ['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED'] })
  @IsOptional()
  @IsEnum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED'])
  status?: ProjectStatus;
}
