import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../database/prisma.service';
import { AuthTokens, JwtPayload } from '@erp-chile/shared-types';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(email: string, password: string): Promise<AuthTokens & { user: any }> {
    const user = await this.prisma.globalUser.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        memberships: {
          include: { tenant: true },
          take: 1,
        },
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const passwordValid = await bcrypt.compare(password, user.hashedPassword);
    if (!passwordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Actualizar último login
    await this.prisma.globalUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Obtener el primer tenant del usuario (en MVP solo hay uno por usuario)
    const membership = user.memberships[0];
    if (!membership) {
      throw new UnauthorizedException('Usuario sin empresa asignada');
    }

    // Obtener la empresa principal del tenant
    const company = await this.prisma.runInTenantSchema(
      (tx) => tx.company.findFirst({ where: { status: 'ACTIVE' } }),
      membership.tenant.schemaName,
    );

    if (!company) {
      throw new NotFoundException('Empresa no encontrada');
    }

    // Obtener el rol del usuario en esa empresa
    const userRole = await this.prisma.runInTenantSchema(
      (tx) =>
        tx.userCompanyRole.findUnique({
          where: { userId_companyId: { userId: user.id, companyId: company.id } },
        }),
      membership.tenant.schemaName,
    );

    const role = userRole?.role ?? (membership.isOwner ? 'OWNER' : 'VIEWER');

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      tenantId: membership.tenantId,
      tenantSchema: membership.tenant.schemaName,
      companyId: company.id,
      role,
      fullName: user.fullName,
    };

    const tokens = await this.generateTokens(payload);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role,
        companyId: company.id,
        companyName: company.businessName,
      },
    };
  }

  async refreshTokens(userId: string, oldToken: string): Promise<AuthTokens> {
    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { token: oldToken },
      include: { user: { include: { memberships: { include: { tenant: true } } } } },
    });

    if (!storedToken || storedToken.userId !== userId) {
      throw new UnauthorizedException('Refresh token inválido');
    }

    if (new Date() > storedToken.expiresAt) {
      await this.prisma.refreshToken.delete({ where: { id: storedToken.id } });
      throw new UnauthorizedException('Refresh token expirado');
    }

    // Rotar el refresh token
    await this.prisma.refreshToken.delete({ where: { id: storedToken.id } });

    const user = storedToken.user;
    const membership = user.memberships[0];

    const company = await this.prisma.runInTenantSchema(
      (tx) => tx.company.findFirst({ where: { status: 'ACTIVE' } }),
      membership.tenant.schemaName,
    );

    const userRole = await this.prisma.runInTenantSchema(
      (tx) =>
        tx.userCompanyRole.findUnique({
          where: { userId_companyId: { userId: user.id, companyId: company!.id } },
        }),
      membership.tenant.schemaName,
    );

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      tenantId: membership.tenantId,
      tenantSchema: membership.tenant.schemaName,
      companyId: company!.id,
      role: userRole?.role ?? 'VIEWER',
      fullName: user.fullName,
    };

    return this.generateTokens(payload);
  }

  async logout(userId: string, refreshToken: string): Promise<void> {
    await this.prisma.refreshToken.deleteMany({
      where: { userId, token: refreshToken },
    });
  }

  private async generateTokens(payload: JwtPayload): Promise<AuthTokens> {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(payload, {
        secret: this.config.get('JWT_SECRET'),
        expiresIn: this.config.get('JWT_EXPIRES_IN', '15m'),
      }),
      this.jwt.signAsync(
        { sub: payload.sub },
        {
          secret: this.config.get('JWT_REFRESH_SECRET'),
          expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN', '7d'),
        },
      ),
    ]);

    // Guardar refresh token en DB
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.prisma.refreshToken.create({
      data: { userId: payload.sub, token: refreshToken, expiresAt },
    });

    return { accessToken, refreshToken };
  }
}
