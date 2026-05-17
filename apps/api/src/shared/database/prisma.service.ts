import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { TenantContext } from '../tenant/tenant.context';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    await this.$connect();
    this.logger.log('Prisma conectado');
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  // Ejecuta operaciones dentro del schema del tenant actual.
  // Usa SET LOCAL search_path para que sea transaction-scoped y thread-safe.
  async runInTenantSchema<T>(
    fn: (tx: Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>) => Promise<T>,
    schemaOverride?: string,
  ): Promise<T> {
    const schema = schemaOverride ?? TenantContext.getSchemaName();

    return this.$transaction(async (tx) => {
      await tx.$executeRawUnsafe(
        `SET LOCAL search_path TO "${schema}", public`,
      );
      return fn(tx);
    });
  }

  // Crea el schema de un nuevo tenant y replica la estructura base
  async createTenantSchema(schemaName: string): Promise<void> {
    // Sanitizar el nombre del schema para evitar SQL injection
    if (!/^[a-z0-9_]+$/.test(schemaName)) {
      throw new Error(`Nombre de schema inválido: ${schemaName}`);
    }

    await this.$executeRawUnsafe(`CREATE SCHEMA IF NOT EXISTS "${schemaName}"`);

    // Copiar estructura desde tenant_template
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
      await this.$executeRawUnsafe(
        `CREATE TABLE IF NOT EXISTS "${schemaName}"."${table}" (LIKE tenant_template."${table}" INCLUDING ALL)`,
      );
    }

    this.logger.log(`Schema creado: ${schemaName}`);
  }
}
