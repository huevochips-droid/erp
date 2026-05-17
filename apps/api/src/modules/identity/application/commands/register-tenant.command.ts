import {
  Injectable,
  ConflictException,
  Logger,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { RegisterDto } from '../dtos/register.dto';
import { validateRut, formatRut } from '@erp-chile/shared-utils';
import { formatPeriodName, getPeriodStart, getPeriodEnd } from '@erp-chile/shared-utils';

@Injectable()
export class RegisterTenantCommand {
  private readonly logger = new Logger(RegisterTenantCommand.name);

  constructor(private readonly prisma: PrismaService) {}

  async execute(dto: RegisterDto): Promise<{ tenantId: string; companyId: string }> {
    const { company, owner } = dto;

    // Validar RUT
    const rutClean = company.rut.replace(/[.\-]/g, '').toUpperCase();
    if (!validateRut(company.rut)) {
      throw new ConflictException('RUT de empresa inválido');
    }

    // Verificar email no duplicado
    const existingUser = await this.prisma.globalUser.findUnique({
      where: { email: owner.email.toLowerCase() },
    });
    if (existingUser) {
      throw new ConflictException('El email ya está registrado');
    }

    // Generar slug único para el tenant
    const slug = this.generateSlug(company.businessName);
    const schemaName = `tenant_${slug.replace(/-/g, '_').substring(0, 30)}`;

    // Verificar slug no duplicado
    const existingTenant = await this.prisma.tenant.findUnique({ where: { slug } });
    if (existingTenant) {
      throw new ConflictException('Esta empresa ya está registrada');
    }

    this.logger.log(`Creando tenant: ${slug} (schema: ${schemaName})`);

    // 1. Crear schema de PostgreSQL para este tenant
    await this.prisma.createTenantSchema(schemaName);

    // 2. Crear tenant en schema público
    const tenant = await this.prisma.tenant.create({
      data: { slug, name: company.businessName, schemaName, status: 'TRIAL' },
    });

    // 3. Crear usuario global (hash de contraseña)
    const hashedPassword = await bcrypt.hash(owner.password, 12);
    const user = await this.prisma.globalUser.create({
      data: {
        email: owner.email.toLowerCase(),
        hashedPassword,
        fullName: owner.fullName,
      },
    });

    // 4. Crear membresía tenant-usuario
    await this.prisma.tenantMembership.create({
      data: { tenantId: tenant.id, userId: user.id, isOwner: true },
    });

    // 5. Crear empresa dentro del schema del tenant
    const companyRecord = await this.prisma.runInTenantSchema(async (tx) => {
      const newCompany = await tx.company.create({
        data: {
          rut: formatRut(company.rut),
          businessName: company.businessName,
          tradeName: company.tradeName,
          address: company.address,
          commune: company.commune,
          phone: company.phone,
          industry: company.industry,
          template: company.industry.toLowerCase(),
          taxRegime: 'GENERAL',
          currency: 'CLP',
        },
      });

      // 6. Crear sucursal principal
      await tx.branch.create({
        data: {
          companyId: newCompany.id,
          name: company.tradeName ?? company.businessName,
          address: company.address,
          isHeadquarters: true,
        },
      });

      // 7. Asignar rol OWNER al usuario en la empresa
      await tx.userCompanyRole.create({
        data: {
          userId: user.id,
          companyId: newCompany.id,
          role: 'OWNER',
        },
      });

      // 8. Crear el período contable del mes actual
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth() + 1;

      await tx.accountingPeriod.create({
        data: {
          companyId: newCompany.id,
          year,
          month,
          name: formatPeriodName(year, month),
          startDate: getPeriodStart(year, month),
          endDate: getPeriodEnd(year, month),
          status: 'OPEN',
          openedAt: new Date(),
          openedBy: user.id,
        },
      });

      return newCompany;
    }, schemaName);

    this.logger.log(`Tenant creado exitosamente: ${tenant.id} — Empresa: ${companyRecord.id}`);

    return { tenantId: tenant.id, companyId: companyRecord.id };
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '') // quitar tildes
      .replace(/[^a-z0-9\s-]/g, '')    // solo alfanumérico y espacios
      .trim()
      .replace(/\s+/g, '-')            // espacios a guiones
      .substring(0, 40);
  }
}
