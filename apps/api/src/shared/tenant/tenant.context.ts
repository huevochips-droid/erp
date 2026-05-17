import { AsyncLocalStorage } from 'async_hooks';

interface TenantStore {
  tenantId: string;
  schemaName: string;
  companyId: string;
}

const storage = new AsyncLocalStorage<TenantStore>();

export const TenantContext = {
  run<T>(store: TenantStore, fn: () => T): T {
    return storage.run(store, fn);
  },

  get(): TenantStore | undefined {
    return storage.getStore();
  },

  getSchemaName(): string {
    return storage.getStore()?.schemaName ?? 'tenant_template';
  },

  getTenantId(): string | undefined {
    return storage.getStore()?.tenantId;
  },

  getCompanyId(): string | undefined {
    return storage.getStore()?.companyId;
  },
};
