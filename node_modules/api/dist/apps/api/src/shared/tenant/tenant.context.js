"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantContext = void 0;
const async_hooks_1 = require("async_hooks");
const storage = new async_hooks_1.AsyncLocalStorage();
exports.TenantContext = {
    run(store, fn) {
        return storage.run(store, fn);
    },
    get() {
        return storage.getStore();
    },
    getSchemaName() {
        return storage.getStore()?.schemaName ?? 'tenant_template';
    },
    getTenantId() {
        return storage.getStore()?.tenantId;
    },
    getCompanyId() {
        return storage.getStore()?.companyId;
    },
};
//# sourceMappingURL=tenant.context.js.map