/**
 * Seed de reglas de determinación de cuentas para LCR Construcción EIRL.
 * Se ejecuta contra el schema tenant_lcr (o cualquier companyId pasado como argumento).
 *
 * Uso: node -r dotenv/config -r ts-node/register prisma/seeds/account-determination-rules.ts [companyId]
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const DEFAULT_RULES = [
  // ── COMPRAS ──────────────────────────────────────────────────────
  { module: 'PURCHASES', transactionType: 'IVA_CREDITO_FISCAL', accountCode: '1.1.03.001', description: 'IVA Crédito Fiscal' },
  { module: 'PURCHASES', transactionType: 'PROVEEDORES',        accountCode: '2.1.01.001', description: 'Proveedores Nacionales' },
  { module: 'PURCHASES', transactionType: 'BANCO_DEFAULT',      accountCode: '1.1.01.003', description: 'Banco BCI Cuenta Corriente' },

  // ── REMUNERACIONES ───────────────────────────────────────────────
  { module: 'PAYROLL', transactionType: 'SUELDOS_OBRA',     accountCode: '5.1.02.001', description: 'Sueldos Personal Obra' },
  { module: 'PAYROLL', transactionType: 'HORAS_EXTRA_OBRA', accountCode: '5.1.02.002', description: 'Horas Extra Personal Obra' },
  { module: 'PAYROLL', transactionType: 'COTIZ_OBRA',       accountCode: '5.1.02.003', description: 'Cotizaciones Cargo Empresa — Obra' },
  { module: 'PAYROLL', transactionType: 'GRAT_OBRA',        accountCode: '5.1.02.004', description: 'Gratificaciones Personal Obra' },
  { module: 'PAYROLL', transactionType: 'SUELDOS_ADM',      accountCode: '5.2.01.001', description: 'Sueldos Personal Administración' },
  { module: 'PAYROLL', transactionType: 'COTIZ_ADM',        accountCode: '5.2.01.002', description: 'Cotizaciones Cargo Empresa — Adm.' },
  { module: 'PAYROLL', transactionType: 'GRAT_ADM',         accountCode: '5.2.01.003', description: 'Gratificaciones Personal Administración' },
  { module: 'PAYROLL', transactionType: 'REMUN_POR_PAGAR',  accountCode: '2.1.03.001', description: 'Remuneraciones por Pagar' },
  { module: 'PAYROLL', transactionType: 'AFP_POR_PAGAR',    accountCode: '2.1.03.002', description: 'AFP por Enterar' },
  { module: 'PAYROLL', transactionType: 'SALUD_POR_PAGAR',  accountCode: '2.1.03.003', description: 'Salud por Enterar' },
  { module: 'PAYROLL', transactionType: 'MUTUAL_POR_PAGAR', accountCode: '2.1.03.004', description: 'Mutual de Seguridad por Enterar' },
  { module: 'PAYROLL', transactionType: 'GRAT_POR_PAGAR',   accountCode: '2.1.03.005', description: 'Gratificaciones por Pagar' },
  { module: 'PAYROLL', transactionType: 'IUE_POR_PAGAR',    accountCode: '2.1.02.004', description: 'IUE 2ª Categoría Retenido' },

  // ── INVENTARIO ───────────────────────────────────────────────────
  { module: 'INVENTORY', transactionType: 'INVENTARIO',           accountCode: '1.1.05.001', description: 'Inventario Materiales' },
  { module: 'INVENTORY', transactionType: 'COSTO_VENTAS',         accountCode: '4.1.01.001', description: 'Costo de Ventas' },
  { module: 'INVENTORY', transactionType: 'VARIACION_INVENTARIO', accountCode: '4.1.01.002', description: 'Variación de Inventarios' },
];

async function seed(companyId: string) {
  // We need to set the search_path to the tenant schema
  // First find the company to get its schema name
  const tenant = await (prisma as any).$queryRaw`
    SELECT schema_name FROM public.tenants WHERE slug = 'lcr' LIMIT 1
  `;

  const schemaName: string = Array.isArray(tenant) && tenant[0]?.schema_name
    ? tenant[0].schema_name
    : 'tenant_template';

  console.log(`Seeding account determination rules → schema: ${schemaName}, company: ${companyId}`);

  await (prisma as any).$executeRawUnsafe(`SET search_path TO "${schemaName}", public`);

  let seeded = 0;
  for (const rule of DEFAULT_RULES) {
    await (prisma as any).accountDeterminationRule.upsert({
      where: {
        companyId_module_transactionType: {
          companyId,
          module: rule.module,
          transactionType: rule.transactionType,
        },
      },
      create: { companyId, ...rule },
      update: { accountCode: rule.accountCode, description: rule.description },
    });
    seeded++;
  }

  console.log(`✓ ${seeded} reglas de determinación sembradas`);
}

async function main() {
  const companyId = process.argv[2];
  if (!companyId) {
    // Try to auto-detect: find the LCR company
    const companies = await (prisma as any).$queryRaw`
      SELECT id FROM tenant_template.companies WHERE rut = '13952901-4' LIMIT 1
    `.catch(() => []);

    if (Array.isArray(companies) && companies[0]?.id) {
      await seed(companies[0].id);
    } else {
      console.error('Pasa el companyId como argumento: node seed.js <companyId>');
      process.exit(1);
    }
  } else {
    await seed(companyId);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
