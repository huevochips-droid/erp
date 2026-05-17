import {
  IsString,
  IsOptional,
  IsDateString,
  IsNumber,
  IsEnum,
  IsBoolean,
  IsArray,
  ValidateNested,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEmployeeDto {
  @ApiProperty()
  @IsString()
  companyId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branchId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  costCenterId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  projectId?: string;

  @ApiProperty({ example: '12.345.678-9' })
  @IsString()
  rut: string;

  @ApiProperty({ example: 'Juan' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Pérez González' })
  @IsString()
  lastName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ enum: ['INDEFINIDO', 'PLAZO_FIJO', 'OBRA_FAENA', 'HONORARIOS'] })
  @IsEnum(['INDEFINIDO', 'PLAZO_FIJO', 'OBRA_FAENA', 'HONORARIOS'])
  contractType: string;

  @ApiProperty({ example: '2024-03-01' })
  @IsDateString()
  startDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ example: 'Maestro de Obra' })
  @IsString()
  position: string;

  @ApiPropertyOptional({ example: 'Obras' })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiProperty({ example: 750000 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  baseSalary: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  colacion?: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  movilizacion?: number;

  @ApiPropertyOptional({
    enum: ['CAPITAL', 'CUPRUM', 'HABITAT', 'PLANVITAL', 'PROVIDA', 'UNO'],
    default: 'CAPITAL',
  })
  @IsOptional()
  @IsEnum(['CAPITAL', 'CUPRUM', 'HABITAT', 'PLANVITAL', 'PROVIDA', 'UNO'])
  afpCode?: string;

  @ApiPropertyOptional({ example: 0.1044, description: 'Tasa AFP empleado (decimal)' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 4 })
  afpRate?: number;

  @ApiPropertyOptional({ enum: ['FONASA', 'ISAPRE'], default: 'FONASA' })
  @IsOptional()
  @IsEnum(['FONASA', 'ISAPRE'])
  healthSystem?: string;

  @ApiPropertyOptional({ example: 0.07 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 4 })
  healthRate?: number;

  @ApiPropertyOptional({ example: 0.0093 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 4 })
  mutualRate?: number;
}

export class CreatePayrollRunDto {
  @ApiProperty()
  @IsString()
  companyId: string;

  @ApiProperty({ example: 2024 })
  @IsNumber()
  @Min(2020)
  @Max(2099)
  year: number;

  @ApiProperty({ example: 5, description: 'Mes (1-12)' })
  @IsNumber()
  @Min(1)
  @Max(12)
  month: number;

  @ApiProperty({ example: 37000, description: 'Valor UF del mes' })
  @IsNumber({ maxDecimalPlaces: 2 })
  uf: number;

  @ApiProperty({ example: 66000, description: 'Valor UTM del mes' })
  @IsNumber({ maxDecimalPlaces: 2 })
  utm: number;

  @ApiProperty({ example: 460000, description: 'Ingreso Mínimo Mensual vigente' })
  @IsNumber({ maxDecimalPlaces: 2 })
  imm: number;
}

export class PayrollEntryOverrideDto {
  @ApiProperty({ description: 'ID del empleado' })
  @IsString()
  employeeId: string;

  @ApiPropertyOptional({ example: 50000 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  overtimePay?: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  bonusImponible?: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  bonusNoImpon?: number;

  @ApiPropertyOptional({ example: 0, description: 'Descuentos adicionales (anticipos, préstamos, etc)' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  otherDiscounts?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  includeGratificacion?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  projectId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  costCenterId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class ProcessPayrollRunDto {
  @ApiProperty()
  @IsString()
  companyId: string;

  @ApiPropertyOptional({ type: [PayrollEntryOverrideDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PayrollEntryOverrideDto)
  overrides?: PayrollEntryOverrideDto[];
}

export class PostPayrollRunDto {
  @ApiProperty()
  @IsString()
  companyId: string;

  @ApiProperty({ example: '2024-05-31', description: 'Fecha contable del asiento de remuneraciones' })
  @IsDateString()
  accountingDate: string;
}
