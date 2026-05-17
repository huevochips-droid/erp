import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { PrismaModule } from './shared/database/prisma.module';
import { AuthModule } from './shared/auth/auth.module';
import { TenantMiddleware } from './shared/tenant/tenant.middleware';
import { IdentityModule } from './modules/identity/identity.module';
import { AccountingModule } from './modules/accounting/accounting.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { PurchasesModule } from './modules/purchases/purchases.module';
import { PayrollModule } from './modules/payroll/payroll.module';
import { CustomizingModule } from './modules/customizing/customizing.module';
import { InventoryModule } from './modules/inventory/inventory.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    EventEmitterModule.forRoot(),
    PrismaModule,
    AuthModule,
    IdentityModule,
    AccountingModule,
    CustomizingModule,
    ProjectsModule,
    PurchasesModule,
    PayrollModule,
    InventoryModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TenantMiddleware).forRoutes('*');
  }
}
