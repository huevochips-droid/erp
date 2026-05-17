import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';

export type AccountKey =
  // Purchases
  | 'IVA_CREDITO_FISCAL'
  | 'PROVEEDORES'
  | 'BANCO_DEFAULT'
  // Payroll
  | 'SUELDOS_OBRA'
  | 'HORAS_EXTRA_OBRA'
  | 'COTIZ_OBRA'
  | 'GRAT_OBRA'
  | 'SUELDOS_ADM'
  | 'COTIZ_ADM'
  | 'GRAT_ADM'
  | 'REMUN_POR_PAGAR'
  | 'AFP_POR_PAGAR'
  | 'SALUD_POR_PAGAR'
  | 'MUTUAL_POR_PAGAR'
  | 'GRAT_POR_PAGAR'
  | 'IUE_POR_PAGAR'
  // Inventory
  | 'INVENTARIO'
  | 'COSTO_VENTAS'
  | 'VARIACION_INVENTARIO';

@Injectable()
export class AccountDeterminationService {
  private readonly logger = new Logger(AccountDeterminationService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Resolve one account code. Tries DB rule first, falls back to static map.
   * Throws NotFoundException if no rule and no fallback.
   */
  async resolve(
    companyId: string,
    module: string,
    transactionType: AccountKey,
  ): Promise<string> {
    const schemaName = TenantContext.getSchemaName();

    const rule = await this.prisma.runInTenantSchema(async (tx) => {
      return tx.accountDeterminationRule.findFirst({
        where: { companyId, module, transactionType, isActive: true },
        orderBy: { priority: 'desc' },
      });
    }, schemaName);

    if (rule) return rule.accountCode;

    throw new NotFoundException(
      `No hay regla de determinación de cuenta para ${module}.${transactionType}. ` +
        'Configura la regla en el módulo de personalización antes de continuar.',
    );
  }

  /**
   * Resolve multiple keys at once. Returns a map.
   */
  async resolveMany(
    companyId: string,
    module: string,
    keys: AccountKey[],
  ): Promise<Record<AccountKey, string>> {
    const schemaName = TenantContext.getSchemaName();

    const rules = await this.prisma.runInTenantSchema(async (tx) => {
      return tx.accountDeterminationRule.findMany({
        where: {
          companyId,
          module,
          transactionType: { in: keys },
          isActive: true,
        },
        orderBy: { priority: 'desc' },
      });
    }, schemaName);

    const ruleMap = new Map(rules.map((r) => [r.transactionType, r.accountCode]));
    const result: Record<string, string> = {};

    for (const key of keys) {
      const code = ruleMap.get(key);
      if (!code) {
        throw new NotFoundException(
          `No hay regla de determinación de cuenta para ${module}.${key}. ` +
            'Configura la regla en el módulo de personalización antes de continuar.',
        );
      }
      result[key] = code;
    }

    return result as Record<AccountKey, string>;
  }

  async listRules(companyId: string) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.accountDeterminationRule.findMany({
        where: { companyId },
        orderBy: [{ module: 'asc' }, { transactionType: 'asc' }],
      });
    }, schemaName);
  }

  async upsertRule(
    companyId: string,
    module: string,
    transactionType: string,
    accountCode: string,
    description?: string,
  ) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.accountDeterminationRule.upsert({
        where: { companyId_module_transactionType: { companyId, module, transactionType } },
        create: { companyId, module, transactionType, accountCode, description },
        update: { accountCode, description, updatedAt: new Date() },
      });
    }, schemaName);
  }

  async bulkSeed(
    companyId: string,
    rules: Array<{ module: string; transactionType: string; accountCode: string; description?: string }>,
  ) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      let created = 0;
      for (const r of rules) {
        await tx.accountDeterminationRule.upsert({
          where: {
            companyId_module_transactionType: {
              companyId,
              module: r.module,
              transactionType: r.transactionType,
            },
          },
          create: { companyId, ...r },
          update: { accountCode: r.accountCode, description: r.description },
        });
        created++;
      }
      return { seeded: created };
    }, schemaName);
  }
}
