import { PrismaService } from '../../../../shared/database/prisma.service';
import { RegisterDto } from '../dtos/register.dto';
export declare class RegisterTenantCommand {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    execute(dto: RegisterDto): Promise<{
        tenantId: string;
        companyId: string;
    }>;
    private generateSlug;
}
