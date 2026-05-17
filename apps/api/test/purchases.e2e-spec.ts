import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from '../src/shared/database/prisma.service';
import { JwtGuard } from '../src/shared/auth/guards/jwt.guard';

describe('Purchases E2E - invoice project requirement', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  const SCHEMA = 'tenant_e2e_invoices';

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideGuard(JwtGuard)
      .useValue({
        canActivate: (ctx: any) => {
          const req = ctx.switchToHttp().getRequest();
          // attach a test user with tenant info so TenantMiddleware sets TenantContext
          req.user = {
            sub: 'e2e-user',
            fullName: 'E2E Tester',
            tenantId: 't-e2e',
            tenantSchema: SCHEMA,
            companyId: 'company-e2e-1',
          };
          return true;
        },
      })
      .compile();

    app = moduleRef.createNestApplication();
    await app.init();

    prisma = moduleRef.get(PrismaService);

    // create tenant schema and seed minimal data
    await prisma.createTenantSchema(SCHEMA);

    await prisma.runInTenantSchema(async (tx) => {
      const companyId = 'company-e2e-1';
      await tx.company.create({
        data: {
          id: companyId,
          rut: '11111111-1',
          businessName: 'E2E Company',
          template: 'construccion',
          industry: 'CONSTRUCTION',
          taxRegime: 'GENERAL',
        },
      });

      await tx.supplier.create({
        data: { id: 'supplier-e2e-1', companyId, rut: '76.111.111-1', name: 'Proveedor E2E', isActive: true },
      });

      await tx.account.create({
        data: {
          id: 'acct-e2e-1',
          companyId,
          code: '5.1.01.001',
          name: 'Gasto E2E',
          accountType: 'EXPENSE',
          level: 4,
          isGroup: false,
          isActive: true,
        },
      });

      await tx.project.create({
        data: {
          id: 'project-e2e-1',
          companyId,
          code: 'OBR-E2E-1',
          name: 'Obra E2E',
          projectType: 'OBRA_NUEVA',
          contractType: 'SUMA_ALZADA',
          status: 'PLANNING',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });
    }, SCHEMA);
  }, 30000);

  afterAll(async () => {
    try {
      await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${SCHEMA}" CASCADE`);
    } catch (e) {
      // ignore
    }
    await app.close();
  });

  it('returns 400 when creating invoice without projectId for consigruccion template', async () => {
    const body = {
      companyId: 'company-e2e-1',
      supplierId: 'supplier-e2e-1',
      documentType: 'FACTURA',
      folio: 'E2E-001',
      invoiceDate: new Date().toISOString().slice(0, 10),
      lines: [{ accountCode: '5.1.01.001', description: 'Item', unitPrice: 1000 }],
    };

    await request(app.getHttpServer())
      .post(`/purchases/invoices`)
      .send(body)
      .expect(400);
  });

  it('creates invoice when projectId provided', async () => {
    const body = {
      companyId: 'company-e2e-1',
      supplierId: 'supplier-e2e-1',
      documentType: 'FACTURA',
      folio: 'E2E-002',
      invoiceDate: new Date().toISOString().slice(0, 10),
      projectId: 'project-e2e-1',
      lines: [{ accountCode: '5.1.01.001', description: 'Item', unitPrice: 1000 }],
    };

    const res = await request(app.getHttpServer()).post(`/purchases/invoices`).send(body).expect(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('lines');
  }, 20000);
});
