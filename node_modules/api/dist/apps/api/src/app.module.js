"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const event_emitter_1 = require("@nestjs/event-emitter");
const prisma_module_1 = require("./shared/database/prisma.module");
const auth_module_1 = require("./shared/auth/auth.module");
const tenant_middleware_1 = require("./shared/tenant/tenant.middleware");
const identity_module_1 = require("./modules/identity/identity.module");
const accounting_module_1 = require("./modules/accounting/accounting.module");
const projects_module_1 = require("./modules/projects/projects.module");
const purchases_module_1 = require("./modules/purchases/purchases.module");
const payroll_module_1 = require("./modules/payroll/payroll.module");
const customizing_module_1 = require("./modules/customizing/customizing.module");
const inventory_module_1 = require("./modules/inventory/inventory.module");
let AppModule = class AppModule {
    configure(consumer) {
        consumer.apply(tenant_middleware_1.TenantMiddleware).forRoutes('*');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            event_emitter_1.EventEmitterModule.forRoot(),
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            identity_module_1.IdentityModule,
            accounting_module_1.AccountingModule,
            customizing_module_1.CustomizingModule,
            projects_module_1.ProjectsModule,
            purchases_module_1.PurchasesModule,
            payroll_module_1.PayrollModule,
            inventory_module_1.InventoryModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map