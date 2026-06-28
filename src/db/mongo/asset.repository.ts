import { randomUUID } from 'node:crypto';
import { Asset } from './asset.model.js';

export type AssetFilter = { type?: string; status?: string };

function clean(f: AssetFilter): Record<string, string> {
  const o: Record<string, string> = {};
  if (f.type) o.type = f.type;
  if (f.status) o.status = f.status;
  return o;
}

export const assetRepo = {
  list(tenantId: string, f: AssetFilter, page: number, limit: number) {
    return Asset.find({ tenant_id: tenantId, ...clean(f) })
      .sort({ installed_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();
  },

  count(tenantId: string, f: AssetFilter) {
    return Asset.countDocuments({ tenant_id: tenantId, ...clean(f) });
  },

  findById(tenantId: string, id: string) {
    return Asset.findOne({ _id: id, tenant_id: tenantId }).lean();
  },

  async create(tenantId: string, doc: Record<string, unknown>) {
    const { id, _id, tenant_id, ...rest } = doc as Record<string, unknown>;
    const newId = (id as string) ?? (_id as string) ?? randomUUID();
    const created = await Asset.create({ ...rest, _id: newId, tenant_id: tenantId });
    return created.toObject();
  },

  update(tenantId: string, id: string, patch: Record<string, unknown>) {
    const { id: _i, _id, tenant_id, ...safe } = patch as Record<string, unknown>;
    return Asset.findOneAndUpdate(
      { _id: id, tenant_id: tenantId },
      { $set: safe },
      { returnDocument: 'after' }
    ).lean();
  },

  remove(tenantId: string, id: string) {
    return Asset.findOneAndDelete({ _id: id, tenant_id: tenantId }).lean();
  },

  aggregateSummary(tenantId: string) {
    return Asset.aggregate([
      { $match: { tenant_id: tenantId } },
      {
        $facet: {
          total: [{ $count: 'n' }],
          by_status: [{ $group: { _id: '$status', n: { $sum: 1 } } }],
          by_type: [{ $group: { _id: '$type', n: { $sum: 1 } } }],
        },
      },
    ]);
  },
};
