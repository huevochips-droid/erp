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
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { JwtGuard } from '../../../../shared/auth/guards/jwt.guard';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';
import { PayrollRunCommand } from '../../application/commands/payroll-run.command';
import {
  CreatePayrollRunDto,
  ProcessPayrollRunDto,
  PostPayrollRunDto,
} from '../../application/dtos/payroll.dto';

class CloseRunDto {
  @ApiProperty()
  @IsString()
  companyId: string;
}

@ApiTags('Remuneraciones — Procesos')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('payroll/runs')
export class PayrollRunsController {
  constructor(
    private readonly command: PayrollRunCommand,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Lista procesos de remuneraciones' })
  async findAll(
    @Query('companyId') companyId: string,
    @Query('year') year?: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const where: any = { companyId };
      if (year) where.year = parseInt(year, 10);

      return tx.payrollRun.findMany({
        where,
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
        select: {
          id: true,
          year: true,
          month: true,
          name: true,
          status: true,
          totalGross: true,
          totalNet: true,
          totalEmployer: true,
          employeeCount: true,
          postedAt: true,
          createdAt: true,
        },
      });
    }, schemaName);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle proceso con liquidaciones individuales' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.payrollRun.findFirstOrThrow({
        where: { id, companyId },
        include: {
          entries: {
            include: {
              employee: {
                select: {
                  rut: true,
                  firstName: true,
                  lastName: true,
                  position: true,
                  department: true,
                  afpCode: true,
                  healthSystem: true,
                },
              },
            },
            orderBy: { employee: { lastName: 'asc' } },
          },
        },
      });
    }, schemaName);
  }

  @Post()
  @ApiOperation({ summary: 'Crear proceso mensual de remuneraciones' })
  async create(@Body() dto: CreatePayrollRunDto, @Request() req: any) {
    return this.command.create(dto, req.user.sub, req.user.fullName);
  }

  @Post(':id/process')
  @ApiOperation({ summary: 'Calcular liquidaciones (puede re-ejecutarse en DRAFT)' })
  async process(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ProcessPayrollRunDto,
    @Request() req: any,
  ) {
    return this.command.process(id, dto, req.user.sub);
  }

  @Post(':id/post')
  @ApiOperation({ summary: 'Contabilizar proceso — genera asiento automático' })
  async post(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PostPayrollRunDto,
    @Request() req: any,
  ) {
    return this.command.post(id, dto, req.user.sub, req.user.fullName, req.ip);
  }

  @Post(':id/close')
  @ApiOperation({ summary: 'Cerrar proceso (POSTED → CLOSED)' })
  async close(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CloseRunDto,
    @Request() req: any,
  ) {
    return this.command.close(id, dto.companyId, req.user.sub);
  }
}
