import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsEnum, IsDateString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { JwtGuard } from '../../../../shared/auth/guards/jwt.guard';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';
import { CreateEmployeeDto } from '../../application/dtos/payroll.dto';

class TerminateEmployeeDto {
  @IsDateString()
  terminationDate: string;

  @IsString()
  terminationReason: string;
}

// AFP rates vigentes 2024
const AFP_RATES: Record<string, number> = {
  CAPITAL: 0.1044,
  CUPRUM: 0.1044,
  HABITAT: 0.1027,
  PLANVITAL: 0.1057,
  PROVIDA: 0.1058,
  UNO: 0.1049,
};

@ApiTags('Remuneraciones — Empleados')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('payroll/employees')
export class EmployeesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Lista empleados' })
  async findAll(
    @Query('companyId') companyId: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('contractType') contractType?: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const where: any = { companyId };
      if (status) where.status = status;
      if (contractType) where.contractType = contractType;
      if (search) {
        where.OR = [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { rut: { contains: search } },
          { position: { contains: search, mode: 'insensitive' } },
        ];
      }

      return tx.employee.findMany({
        where,
        orderBy: [{ status: 'asc' }, { lastName: 'asc' }],
        select: {
          id: true,
          rut: true,
          firstName: true,
          lastName: true,
          position: true,
          department: true,
          contractType: true,
          baseSalary: true,
          startDate: true,
          status: true,
          afpCode: true,
          healthSystem: true,
        },
      });
    }, schemaName);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle empleado' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.employee.findFirstOrThrow({ where: { id, companyId } });
    }, schemaName);
  }

  @Post()
  @ApiOperation({ summary: 'Contratar empleado' })
  async create(@Body() dto: CreateEmployeeDto) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      // Autocompletar tasa AFP si se especifica el código
      const afpRate =
        dto.afpRate ?? AFP_RATES[dto.afpCode ?? 'CAPITAL'] ?? 0.1044;

      return tx.employee.create({
        data: {
          companyId: dto.companyId,
          branchId: dto.branchId ?? null,
          costCenterId: dto.costCenterId ?? null,
          projectId: dto.projectId ?? null,
          rut: dto.rut,
          firstName: dto.firstName,
          lastName: dto.lastName,
          email: dto.email ?? null,
          phone: dto.phone ?? null,
          contractType: dto.contractType,
          startDate: new Date(dto.startDate),
          endDate: dto.endDate ? new Date(dto.endDate) : null,
          position: dto.position,
          department: dto.department ?? null,
          baseSalary: dto.baseSalary,
          colacion: dto.colacion ?? 0,
          movilizacion: dto.movilizacion ?? 0,
          afpCode: dto.afpCode ?? 'CAPITAL',
          afpRate,
          healthSystem: dto.healthSystem ?? 'FONASA',
          healthRate: dto.healthRate ?? 0.07,
          mutualRate: dto.mutualRate ?? 0.0093,
          status: 'ACTIVE',
        },
      });
    }, schemaName);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar datos empleado' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
    @Body() dto: Partial<CreateEmployeeDto>,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.employee.update({
        where: { id },
        data: {
          baseSalary: dto.baseSalary,
          colacion: dto.colacion,
          movilizacion: dto.movilizacion,
          position: dto.position,
          department: dto.department,
          afpCode: dto.afpCode,
          afpRate: dto.afpRate,
          healthSystem: dto.healthSystem,
          healthRate: dto.healthRate,
          mutualRate: dto.mutualRate,
          projectId: dto.projectId,
          costCenterId: dto.costCenterId,
        },
      });
    }, schemaName);
  }

  @Post(':id/terminate')
  @ApiOperation({ summary: 'Finiquitar empleado' })
  async terminate(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('companyId') companyId: string,
    @Body() dto: TerminateEmployeeDto,
  ) {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.employee.update({
        where: { id },
        data: {
          status: 'TERMINATED',
          terminationDate: new Date(dto.terminationDate),
          terminationReason: dto.terminationReason,
        },
      });
    }, schemaName);
  }
}
