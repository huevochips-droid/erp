import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../database/prisma.service';
import { AuthTokens } from "../../../../../packages/shared-types/src";
export declare class AuthService {
    private readonly prisma;
    private readonly jwt;
    private readonly config;
    constructor(prisma: PrismaService, jwt: JwtService, config: ConfigService);
    login(email: string, password: string): Promise<AuthTokens & {
        user: any;
    }>;
    refreshTokens(userId: string, oldToken: string): Promise<AuthTokens>;
    logout(userId: string, refreshToken: string): Promise<void>;
    private generateTokens;
}
