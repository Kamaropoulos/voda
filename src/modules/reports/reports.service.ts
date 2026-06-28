import { eq, sql } from 'drizzle-orm';
import { db } from '../../db/pg/client.js';
import { tenants, users } from '../../db/pg/schema.js';
import { assetRepo } from '../../db/mongo/asset.repository.js';
import { reportCache } from './reports.cache.js';
import type { Ctx } from '../../lib/rbac.js';

type Bucket = { _id: string; n: number };
const toMap = (rows: Bucket[]): Record<string, number> =>
  Object.fromEntries(rows.map((r) => [r._id, r.n]));

export const reportsService = {
  async assetSummary(ctx: Ctx) {
    const cached = await reportCache.get(ctx.tenantId);
    if (cached) return cached;

    const [tenant] = await db.select().from(tenants).where(eq(tenants.id, ctx.tenantId));
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(eq(users.tenantId, ctx.tenantId));
    const [agg] = (await assetRepo.aggregateSummary(ctx.tenantId)) as Array<{
      total: Array<{ n: number }>;
      by_status: Bucket[];
      by_type: Bucket[];
    }>;

    const data = {
      tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug, user_count: count },
      assets: {
        total: agg.total[0]?.n ?? 0,
        by_status: toMap(agg.by_status),
        by_type: toMap(agg.by_type),
      },
      generated_at: new Date().toISOString(),
    };

    await reportCache.set(ctx.tenantId, data);
    return data;
  },
};
