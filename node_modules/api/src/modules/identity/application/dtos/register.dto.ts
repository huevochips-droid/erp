import { IsString, IsEmail, MinLength, IsOptional, Matches, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CompanyDto {
  @ApiProperty({ example: '76.123.456-7' })
  @IsString()
  @Matches(/^\d{1,2}\.\d{3}\.\d{3}-[\dkK]$/, { message: 'RUT inválido. Formato: XX.XXX.XXX-X' })
  rut: string;

  @ApiProperty({ example: 'LCR Construcción EIRL' })
  @IsString()
  @MinLength(3)
  businessName: string;

  @ApiPropertyOptional({ example: 'LCR' })
  @IsOptional()
  @IsString()
  tradeName?: string;

  @ApiProperty({ example: 'CONSTRUCTION', enum: ['CONSTRUCTION', 'COMMERCE', 'SERVICES', 'OTHER'] })
  @IsString()
  industry: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commune?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;
}

export class OwnerDto {
  @ApiProperty({ example: 'Carlos López' })
  @IsString()
  @MinLength(2)
  fullName: string;

  @ApiProperty({ example: 'carlos@lcr.cl' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'MiPassword123' })
  @IsString()
  @MinLength(8)
  password: string;
}

export class RegisterDto {
  @ApiProperty({ description: 'Datos de la empresa' })
  @ValidateNested()
  @Type(() => CompanyDto)
  company: CompanyDto;

  @ApiProperty({ description: 'Datos del usuario administrador' })
  @ValidateNested()
  @Type(() => OwnerDto)
  owner: OwnerDto;
}
