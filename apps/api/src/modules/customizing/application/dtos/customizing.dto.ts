import { IsString, IsOptional, IsBoolean, IsInt, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpsertAccountRuleDto {
  @ApiProperty() @IsString() module: string;
  @ApiProperty() @IsString() transactionType: string;
  @ApiProperty() @IsString() accountCode: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
}

export class BulkSeedRulesDto {
  @ApiProperty({ type: [UpsertAccountRuleDto] })
  rules: UpsertAccountRuleDto[];
}

export class CreateDocumentClassDto {
  @ApiProperty() @IsString() code: string;
  @ApiProperty() @IsString() name: string;
  @ApiProperty() @IsString() module: string;
  @ApiPropertyOptional() @IsOptional() @IsString() prefix?: string;
}

export class CreateNumberRangeDto {
  @ApiProperty() @IsString() documentClassCode: string;
  @ApiProperty() @IsInt() @Min(2020) @Max(2100) year: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(1) rangeFrom?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() rangeFrom2?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Max(9999999) rangeTo?: number;
}

export class CreateMovementTypeDto {
  @ApiProperty() @IsString() code: string;
  @ApiProperty() @IsString() name: string;
  @ApiProperty() @IsString() direction: string;
  @ApiPropertyOptional() @IsOptional() @IsString() valuationType?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() autoPost?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsString() reverseOf?: string;
}
