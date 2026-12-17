import mongoose from 'mongoose';
import { tenantGuard } from './tenant-guard.js';

const invoiceSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      immutable: true,
    },
    invoiceNumber: { type: String, required: true },
    status: { type: String, enum: ['draft', 'sent', 'paid'], default: 'draft' },
    totalMinor: { type: Number, required: true },
  },
  { timestamps: true },
);

invoiceSchema.index({ tenantId: 1, status: 1, createdAt: -1 });
invoiceSchema.index({ tenantId: 1, invoiceNumber: 1 }, { unique: true });
invoiceSchema.plugin(tenantGuard);

export const Invoice = mongoose.model('Invoice', invoiceSchema);
