import { Test, TestingModule } from '@nestjs/testing';
import { PurchaseInvoiceCommand } from './purchase-invoice.command';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';
import { BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

describe('PurchaseInvoiceCommand (integration)', () => {
  let moduleRef: TestingModule;
  let prisma: PrismaService;
  let command: PurchaseInvoiceCommand;

  const SCHEMA = 'tenant_test_invoices';

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [require('../../../app.module').AppModule],
    }).compile();

    prisma = moduleRef.get(PrismaService);
    command = moduleRef.get(PurchaseInvoiceCommand);

    // Crear schema de tenant y datos mínimos
    await prisma.createTenantSchema(SCHEMA);

    await prisma.runInTenantSchema(async (tx) => {
      // Company
      const companyId = 'company-test-1';
      await tx.company.create({
        data: {
          id: companyId,
          rut: '99999999-9',
          businessName: 'Test Company',
          industry: 'CONSTRUCTION',
          template: 'construccion',
          taxRegime: 'GENERAL',
        },
      });

      // Supplier
      await tx.supplier.create({
        data: {
          id: 'supplier-1',
          companyId,
          rut: '76.111.111-1',
          name: 'Proveedor Test',
          isActive: true,
        },
      });

      // Account used by invoice lines
      await tx.account.create({
        data: {
          id: 'acct-1',
          companyId,
          code: '5.1.01.001',
          name: 'Sueldos Obreros',
          accountType: 'EXPENSE',
          level: 4,
          isGroup: false,
          isActive: true,
        },
      });

      // Project
      await tx.project.create({
        data: {
          id: 'project-1',
          companyId,
          code: 'OBR-001',
          name: 'Obra Test',
          projectType: 'OBRA_NUEVA',
          contractType: 'SUMA_ALZADA',
          status: 'PLANNING',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });
    }, SCHEMA);
  }, 20000);

  afterAll(async () => {
    // Eliminar schema de prueba
    await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${SCHEMA}" CASCADE`);
    await moduleRef.close();
  });

  it('throws when creating invoice without projectId for construccion template', async () => {
    const dto = {
      companyId: 'company-test-1',
      supplierId: 'supplier-1',
      documentType: 'FACTURA',
      folio: '0001',
      invoiceDate: new Date().toISOString().slice(0, 10),
      lines: [
        { accountCode: '5.1.01.001', description: 'Item 1', unitPrice: 1000 },
      ],
    } as any;

    await expect(
      TenantContext.run({ tenantId: 't1', schemaName: SCHEMA, companyId: 'company-test-1' }, async () => {
        return command.create(dto, 'user-1', 'Tester');
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('creates invoice when projectId provided for construccion template', async () => {
    const dto = {
      companyId: 'company-test-1',
      supplierId: 'supplier-1',
      documentType: 'FACTURA',
      folio: '0002',
      invoiceDate: new Date().toISOString().slice(0, 10),
      projectId: 'project-1',
      lines: [
        { accountCode: '5.1.01.001', description: 'Item 1', unitPrice: 1000 },
      ],
    } as any;

    const result = await TenantContext.run({ tenantId: 't1', schemaName: SCHEMA, companyId: 'company-test-1' }, async () => {
      return command.create(dto, 'user-1', 'Tester');
    });

    expect(result).toHaveProperty('id');
    expect(result).toHaveProperty('lines');
    expect(result.totalAmount).toBeDefined();
  }, 20000);
});
