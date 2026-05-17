import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { RegisterTenantCommand } from '../../application/commands/register-tenant.command';
import { RegisterDto } from '../../application/dtos/register.dto';

@ApiTags('Onboarding')
@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly registerTenant: RegisterTenantCommand) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar nueva empresa en el ERP' })
  async register(@Body() dto: RegisterDto) {
    const result = await this.registerTenant.execute(dto);
    return {
      message: 'Empresa registrada exitosamente',
      tenantId: result.tenantId,
      companyId: result.companyId,
    };
  }
}
