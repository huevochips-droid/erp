import { Module } from '@nestjs/common';
import { RegisterTenantCommand } from './application/commands/register-tenant.command';
import { OnboardingController } from './infrastructure/http/onboarding.controller';

@Module({
  controllers: [OnboardingController],
  providers: [RegisterTenantCommand],
  exports: [RegisterTenantCommand],
})
export class IdentityModule {}
