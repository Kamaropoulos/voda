import { assetRepo, type AssetFilter } from '../../db/mongo/asset.repository.js';
import { requireRole, type Ctx } from '../../lib/rbac.js';
import { NotFound } from '../../lib/errors.js';

let onAssetWrite: (tenantId: string) => Promise<void> = async () => { };
export function setOnAssetWrite(fn: (tenantId: string) => Promise<void>): void {
  onAssetWrite = fn;
}

function strip(a: Record<string, unknown>) {
  const { _id, ...rest } = a;
  return { id: _id, ...rest };
}

export const assetsService = {
  async list(ctx: Ctx, f: AssetFilter, page: number, limit: number) {
    const [data, total] = await Promise.all([
      assetRepo.list(ctx.tenantId, f, page, limit),
      assetRepo.count(ctx.tenantId, f),
    ]);
    return { data: data.map(strip), page, limit, total };
  },

  async get(ctx: Ctx, id: string) {
    const a = await assetRepo.findById(ctx.tenantId, id);
    if (!a) throw new NotFound('asset');
    return strip(a);
  },

  async create(ctx: Ctx, body: Record<string, unknown>) {
    requireRole(ctx, 'editor', 'admin');
    const a = await assetRepo.create(ctx.tenantId, body);
    await onAssetWrite(ctx.tenantId);
    return strip(a);
  },

  async update(ctx: Ctx, id: string, patch: Record<string, unknown>) {
    requireRole(ctx, 'editor', 'admin');
    const a = await assetRepo.update(ctx.tenantId, id, patch);
    if (!a) throw new NotFound('asset');
    await onAssetWrite(ctx.tenantId);
    return strip(a);
  },

  async remove(ctx: Ctx, id: string) {
    requireRole(ctx, 'editor', 'admin');
    const a = await assetRepo.remove(ctx.tenantId, id);
    if (!a) throw new NotFound('asset');
    await onAssetWrite(ctx.tenantId);
  },
};
