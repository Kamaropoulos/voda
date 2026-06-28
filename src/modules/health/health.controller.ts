import { Request, Response } from 'express';
import { sql } from 'drizzle-orm';
import { db } from '../../db/pg/client.js';
import { mongoose } from '../../db/mongo/client.js';
import { redis } from '../../db/redis/client.js';

async function ok(probe: Promise<unknown>): Promise<boolean> {
  try {
    await probe;
    return true;
  } catch {
    return false;
  }
}

export const healthController = {
  // Liveness: process is up.
  live(_req: Request, res: Response): void {
    res.status(200).json({
      success: true,
      data: { status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() },
    });
  },

  // Readiness: every backing store is reachable.
  async ready(_req: Request, res: Response): Promise<void> {
    const [postgres, mongo, cache] = await Promise.all([
      ok(db.execute(sql`SELECT 1`)),
      ok(mongoose.connection.db?.admin().ping() ?? Promise.reject(new Error('no connection'))),
      ok(redis.ping()),
    ]);
    const healthy = postgres && mongo && cache;
    res.status(healthy ? 200 : 503).json({
      success: healthy,
      data: { status: healthy ? 'ready' : 'degraded', postgres, mongo, redis: cache },
    });
  },
};
