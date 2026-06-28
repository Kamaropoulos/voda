import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { connectMongo } from '../src/db/mongo/client.js';
import { resetAndSeed } from '../src/db/seed.js';
import { redis } from '../src/db/redis/client.js';
import { reportCache } from '../src/modules/reports/reports.cache.js';
import { tokenFor } from './helpers.js';

let editor: string;

beforeAll(async () => {
  await connectMongo();
  await resetAndSeed();
  editor = await tokenFor('northwind-utilities', 'sam@northwind.test');
}, 60000);

afterEach(() => vi.restoreAllMocks());

describe('report cache degradation', () => {
  it('reportCache.get returns null when redis throws', async () => {
    vi.spyOn(redis, 'get').mockRejectedValueOnce(new Error('redis down'));
    expect(await reportCache.get('any-tenant')).toBeNull();
  });

  it('report endpoint still serves when redis is unavailable', async () => {
    vi.spyOn(redis, 'get').mockRejectedValue(new Error('redis down'));
    vi.spyOn(redis, 'set').mockRejectedValue(new Error('redis down'));

    const r = await request(app)
      .get('/reports/asset-summary')
      .set('authorization', `Bearer ${editor}`);

    expect(r.status).toBe(200);
    expect(r.body.data.assets.total).toBeGreaterThan(0);
  });
});
