import { requireTenant } from './tenant-context.js';

const QUERY_OPS = [
  'find', 'findOne', 'findOneAndUpdate', 'findOneAndDelete',
  'findOneAndReplace', 'updateOne', 'updateMany',
  'deleteOne', 'deleteMany', 'countDocuments', 'distinct',
];

export function tenantGuard(schema) {
  schema.pre(QUERY_OPS, function () {
    const { tenantId } = requireTenant();
    const filter = this.getFilter();
    if (filter.tenantId && String(filter.tenantId) !== String(tenantId)) {
      throw new Error('Query tenant does not match request tenant');
    }
    this.where({ tenantId });

    const update = this.getUpdate?.();
    const setTenant = update?.$set?.tenantId ?? update?.tenantId;
    if (setTenant && String(setTenant) !== String(tenantId)) {
      throw new Error('Cannot move a document to another tenant');
    }
    if (update?.$unset?.tenantId) {
      throw new Error('Cannot unset tenantId');
    }
  });

  schema.pre('aggregate', function () {
    const { tenantId } = requireTenant();
    this.pipeline().unshift({ $match: { tenantId } });
  });

  schema.pre('save', function () {
    const { tenantId } = requireTenant();
    if (!this.tenantId) this.tenantId = tenantId;
    if (String(this.tenantId) !== String(tenantId)) {
      throw new Error('Document tenant does not match request tenant');
    }
  });

  schema.pre('insertMany', function (docs) {
    const { tenantId } = requireTenant();
    for (const doc of docs) {
      if (!doc.tenantId) doc.tenantId = tenantId;
      if (String(doc.tenantId) !== String(tenantId)) {
        throw new Error('Document tenant does not match request tenant');
      }
    }
  });
}
