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
import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { JwtGuard } from '../../../../shared/auth/guards/jwt.guard';
import { AccountingPostingService } from '../../application/services/accounting-posting.service';
import { GetJournalEntriesQuery } from '../../application/queries/get-journal-entries.query';
import { PostJournalEntryDto } from '../../application/dtos/posting-request.dto';

class ReverseEntryDto {
  @ApiProperty()
  @IsString()
  companyId: string;

  @ApiProperty({ example: 'Error de imputación: cuenta incorrecta' })
  @IsString()
  @MinLength(10)
  reason: string;
}

@ApiTags('Contabilidad — Libro Diario')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('accounting/journal-entries')
export class JournalEntriesController {
  constructor(
    private readonly postingService: AccountingPostingService,
    private readonly journalEntriesQuery: GetJournalEntriesQuery,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Libro Diario — listado paginado con filtros' })
  async findAll(
    @Query('companyId') companyId: string,
    @Query('periodId') periodId?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('status') status?: string,
    @Query('originModule') originModule?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    if (!companyId) throw new BadRequestException('companyId es requerido');

    return this.journalEntriesQuery.execute({
      companyId,
      periodId,
      dateFrom,
      dateTo,
      status,
      originModule,
      search,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 50,
    });
  }

  @Post()
  @ApiOperation({ summary: 'Crear asiento contable manual' })
  async create(@Body() dto: PostJournalEntryDto, @Request() req: any) {
    return this.postingService.post(
      {
        companyId: dto.companyId,
        branchId: dto.branchId,
        accountingDate: dto.accountingDate,
        documentDate: dto.documentDate,
        description: dto.description,
        entryType: 'MANUAL',
        lines: dto.lines,
      },
      req.user.sub,
      req.user.fullName,
      req.ip,
    );
  }

  @Post(':id/reverse')
  @ApiOperation({ summary: 'Reversar asiento contable' })
  async reverse(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReverseEntryDto,
    @Request() req: any,
  ) {
    return this.postingService.reverse(
      id,
      dto.companyId,
      dto.reason,
      req.user.sub,
      req.user.fullName,
      req.ip,
    );
  }
}
