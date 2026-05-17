"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var PrismaService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const tenant_context_1 = require("../tenant/tenant.context");
let PrismaService = PrismaService_1 = class PrismaService extends client_1.PrismaClient {
    constructor() {
        super(...arguments);
        this.logger = new common_1.Logger(PrismaService_1.name);
    }
    async onModuleInit() {
        await this.$connect();
        this.logger.log('Prisma conectado');
    }
    async onModuleDestroy() {
        await this.$disconnect();
    }
    async runInTenantSchema(fn, schemaOverride) {
        const schema = schemaOverride ?? tenant_context_1.TenantContext.getSchemaName();
        return this.$transaction(async (tx) => {
            await tx.$executeRawUnsafe(`SET LOCAL search_path TO "${schema}", public`);
            return fn(tx);
        });
    }
    async createTenantSchema(schemaName) {
        if (!/^[a-z0-9_]+$/.test(schemaName)) {
            throw new Error(`Nombre de schema inválido: ${schemaName}`);
        }
        await this.$executeRawUnsafe(`CREATE SCHEMA IF NOT EXISTS "${schemaName}"`);
        const tables = [
            'companies',
            'branches',
            'user_company_roles',
            'accounts',
            'accounting_periods',
            'journal_entries',
            'journal_entry_lines',
            'cost_centers',
            'projects',
        ];
        for (const table of tables) {
            await this.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "${schemaName}"."${table}" (LIKE tenant_template."${table}" INCLUDING ALL)`);
        }
        this.logger.log(`Schema creado: ${schemaName}`);
    }
};
exports.PrismaService = PrismaService;
exports.PrismaService = PrismaService = PrismaService_1 = __decorate([
    (0, common_1.Injectable)()
], PrismaService);
//# sourceMappingURL=prisma.service.js.map