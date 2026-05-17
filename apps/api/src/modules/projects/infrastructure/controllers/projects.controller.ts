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
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IsDateString, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { JwtGuard } from '../../../../shared/auth/guards/jwt.guard';
import { ProjectCommand } from '../../application/commands/project.command';
import { GetProjectsQuery } from '../../application/queries/get-projects.query';
import { GetProjectCostsQuery } from '../../application/queries/get-project-costs.query';
import {
  CreateProjectDto,
  UpdateProjectDto,
} from '../../application/dtos/project.dto';

class CompleteProjectDto {
  @ApiPropertyOptional({ example: '2024-11-15' })
  @IsOptional()
  @IsDateString()
  actualEndDate?: string;
}

@ApiTags('Proyectos / Obras')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('projects')
export class ProjectsController {
  constructor(
    private readonly command: ProjectCommand,
    private readonly query: GetProjectsQuery,
    private readonly costsQuery: GetProjectCostsQuery,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Lista proyectos / obras' })
  async findAll(
    @Query('companyId') companyId: string,
    @Query('status') status?: string,
    @Query('projectType') projectType?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.query.execute({
      companyId,
      status,
      projectType,
      search,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de proyecto' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
  ) {
    return this.query.findOne(id, companyId);
  }

  @Get(':id/costs')
  @ApiOperation({ summary: 'Informe de costos: presupuesto vs real por cuenta' })
  async costs(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
  ) {
    return this.costsQuery.execute(id, companyId);
  }

  @Post()
  @ApiOperation({ summary: 'Crear proyecto / obra' })
  async create(@Body() dto: CreateProjectDto, @Request() req: any) {
    return this.command.create(dto, req.user.sub, req.user.fullName);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar proyecto' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
    @Body() dto: UpdateProjectDto,
    @Request() req: any,
  ) {
    return this.command.update(id, companyId, dto, req.user.sub);
  }

  @Post(':id/activate')
  @ApiOperation({ summary: 'Activar proyecto (PLANNING/ON_HOLD → ACTIVE)' })
  async activate(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
    @Request() req: any,
  ) {
    return this.command.activate(id, companyId, req.user.sub);
  }

  @Post(':id/complete')
  @ApiOperation({ summary: 'Cerrar proyecto como COMPLETADO' })
  async complete(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
    @Body() dto: CompleteProjectDto,
    @Request() req: any,
  ) {
    return this.command.complete(id, companyId, req.user.sub, dto.actualEndDate);
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancelar proyecto' })
  async cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
    @Request() req: any,
  ) {
    return this.command.cancel(id, companyId, req.user.sub);
  }
}
