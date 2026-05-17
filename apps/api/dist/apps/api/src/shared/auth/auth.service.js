"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const bcrypt = __importStar(require("bcrypt"));
const prisma_service_1 = require("../database/prisma.service");
let AuthService = class AuthService {
    constructor(prisma, jwt, config) {
        this.prisma = prisma;
        this.jwt = jwt;
        this.config = config;
    }
    async login(email, password) {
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
            throw new common_1.UnauthorizedException('Credenciales inválidas');
        }
        const passwordValid = await bcrypt.compare(password, user.hashedPassword);
        if (!passwordValid) {
            throw new common_1.UnauthorizedException('Credenciales inválidas');
        }
        await this.prisma.globalUser.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        });
        const membership = user.memberships[0];
        if (!membership) {
            throw new common_1.UnauthorizedException('Usuario sin empresa asignada');
        }
        const company = await this.prisma.runInTenantSchema((tx) => tx.company.findFirst({ where: { status: 'ACTIVE' } }), membership.tenant.schemaName);
        if (!company) {
            throw new common_1.NotFoundException('Empresa no encontrada');
        }
        const userRole = await this.prisma.runInTenantSchema((tx) => tx.userCompanyRole.findUnique({
            where: { userId_companyId: { userId: user.id, companyId: company.id } },
        }), membership.tenant.schemaName);
        const role = userRole?.role ?? (membership.isOwner ? 'OWNER' : 'VIEWER');
        const payload = {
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
    async refreshTokens(userId, oldToken) {
        const storedToken = await this.prisma.refreshToken.findUnique({
            where: { token: oldToken },
            include: { user: { include: { memberships: { include: { tenant: true } } } } },
        });
        if (!storedToken || storedToken.userId !== userId) {
            throw new common_1.UnauthorizedException('Refresh token inválido');
        }
        if (new Date() > storedToken.expiresAt) {
            await this.prisma.refreshToken.delete({ where: { id: storedToken.id } });
            throw new common_1.UnauthorizedException('Refresh token expirado');
        }
        await this.prisma.refreshToken.delete({ where: { id: storedToken.id } });
        const user = storedToken.user;
        const membership = user.memberships[0];
        const company = await this.prisma.runInTenantSchema((tx) => tx.company.findFirst({ where: { status: 'ACTIVE' } }), membership.tenant.schemaName);
        const userRole = await this.prisma.runInTenantSchema((tx) => tx.userCompanyRole.findUnique({
            where: { userId_companyId: { userId: user.id, companyId: company.id } },
        }), membership.tenant.schemaName);
        const payload = {
            sub: user.id,
            email: user.email,
            tenantId: membership.tenantId,
            tenantSchema: membership.tenant.schemaName,
            companyId: company.id,
            role: userRole?.role ?? 'VIEWER',
            fullName: user.fullName,
        };
        return this.generateTokens(payload);
    }
    async logout(userId, refreshToken) {
        await this.prisma.refreshToken.deleteMany({
            where: { userId, token: refreshToken },
        });
    }
    async generateTokens(payload) {
        const [accessToken, refreshToken] = await Promise.all([
            this.jwt.signAsync(payload, {
                secret: this.config.get('JWT_SECRET'),
                expiresIn: this.config.get('JWT_EXPIRES_IN', '15m'),
            }),
            this.jwt.signAsync({ sub: payload.sub }, {
                secret: this.config.get('JWT_REFRESH_SECRET'),
                expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN', '7d'),
            }),
        ]);
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        await this.prisma.refreshToken.create({
            data: { userId: payload.sub, token: refreshToken, expiresAt },
        });
        return { accessToken, refreshToken };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map