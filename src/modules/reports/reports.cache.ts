import { redis } from '../../db/redis/client.js';

const key = (tenantId: string): string => `report:asset-summary:${tenantId}`;
const TTL_SECONDS = 300;

export const reportCache = {
  async get(tenantId: string): Promise<unknown | null> {
    try {
      const v = await redis.get(key(tenantId));
      return v ? JSON.parse(v) : null;
    } catch {
      return null;
    }
  },

  async set(tenantId: string, data: unknown): Promise<void> {
    try {
      await redis.set(key(tenantId), JSON.stringify(data), 'EX', TTL_SECONDS);
    } catch {
      /* ignore */
    }
  },

  async invalidate(tenantId: string): Promise<void> {
    try {
      await redis.del(key(tenantId));
    } catch {
      /* ignore */
    }
  },
};
