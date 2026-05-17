import { RegisterTenantCommand } from '../../application/commands/register-tenant.command';
import { RegisterDto } from '../../application/dtos/register.dto';
export declare class OnboardingController {
    private readonly registerTenant;
    constructor(registerTenant: RegisterTenantCommand);
    register(dto: RegisterDto): Promise<{
        message: string;
        tenantId: string;
        companyId: string;
    }>;
}
