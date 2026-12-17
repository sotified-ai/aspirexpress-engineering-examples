import { AsyncLocalStorage } from 'node:async_hooks';

export const tenantStorage = new AsyncLocalStorage();

export function requireTenant() {
  const store = tenantStorage.getStore();
  if (!store?.tenantId) {
    const error = new Error('Tenant context is missing');
    error.code = 'TENANT_CONTEXT_MISSING';
    throw error;
  }
  return store;
}
