# Multi-tenant Mongoose example

Companion code for the AspireXpress guide "Multi-Tenant SaaS on MongoDB:
Tenant Isolation With Mongoose". Author: Farrukh Khan.

- `tenant-context.js` — per-request tenant context with AsyncLocalStorage; fails closed when missing.
- `tenant-guard.js` — Mongoose plugin that scopes queries, aggregations, saves and insertMany to the current tenant.
- `invoice-model.js` — tenant-owned schema with tenant-first indexes and a per-tenant unique constraint.

Requires Node.js 18+ and Mongoose 8. The guard does not cover raw driver
access or bulkWrite; ban those in tenant-owned code paths.
