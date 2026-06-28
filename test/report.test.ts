import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { connectMongo } from '../src/db/mongo/client.js';
import { resetAndSeed } from '../src/db/seed.js';
import { tokenFor } from './helpers.js';

let editor: string;

beforeAll(async () => {
  await connectMongo();
  await resetAndSeed();
  editor = await tokenFor('northwind-utilities', 'sam@northwind.test');
}, 60000);

describe('/reports/asset-summary', () => {
  it('returns tenant-scoped counts + user_count', async () => {
    const r = await request(app)
      .get('/reports/asset-summary')
      .set('authorization', `Bearer ${editor}`);
    expect(r.status).toBe(200);
    expect(r.body.data.tenant.slug).toBe('northwind-utilities');
    expect(typeof r.body.data.tenant.user_count).toBe('number');
    expect(typeof r.body.data.assets.total).toBe('number');
    expect(r.body.data.assets.by_status.ok).toBeGreaterThan(0);
    expect(Object.keys(r.body.data.assets.by_type).length).toBeGreaterThan(0);
  });

  it('reflects a write after cache invalidation', async () => {
    const before = await request(app)
      .get('/reports/asset-summary')
      .set('authorization', `Bearer ${editor}`);
    const baseline = before.body.data.assets.total as number;

    await request(app)
      .post('/assets')
      .set('authorization', `Bearer ${editor}`)
      .send({ name: 'NWU-REPORT', type: 'sensor', status: 'ok' });

    const after = await request(app)
      .get('/reports/asset-summary')
      .set('authorization', `Bearer ${editor}`);
    expect(after.body.data.assets.total).toBe(baseline + 1);
  });
});
