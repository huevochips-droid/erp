interface TenantStore {
    tenantId: string;
    schemaName: string;
    companyId: string;
}
export declare const TenantContext: {
    run<T>(store: TenantStore, fn: () => T): T;
    get(): TenantStore | undefined;
    getSchemaName(): string;
    getTenantId(): string | undefined;
    getCompanyId(): string | undefined;
};
export {};
