import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { connectMongo } from '../src/db/mongo/client.js';
import { resetAndSeed } from '../src/db/seed.js';
import { tokenFor } from './helpers.js';

let editor: string;
let viewer: string;

beforeAll(async () => {
  await connectMongo();
  await resetAndSeed();
  editor = await tokenFor('northwind-utilities', 'sam@northwind.test');
  viewer = await tokenFor('northwind-utilities', 'declan@northwind.test');
}, 60000);

describe('/assets', () => {
  it('lists filtered + paginated', async () => {
    const r = await request(app)
      .get('/assets?type=sensor&status=ok&limit=5')
      .set('authorization', `Bearer ${editor}`);
    expect(r.status).toBe(200);
    expect(r.body.data.every((a: { type: string; status: string }) => a.type === 'sensor' && a.status === 'ok')).toBe(true);
    expect(r.body.data.length).toBeLessThanOrEqual(5);
    expect(typeof r.body.total).toBe('number');
  });

  it('viewer cannot create (403)', async () => {
    const r = await request(app)
      .post('/assets')
      .set('authorization', `Bearer ${viewer}`)
      .send({ name: 'X', type: 'sensor', status: 'ok' });
    expect(r.status).toBe(403);
  });

  it('create round-trips tenant-specific extras', async () => {
    const r = await request(app)
      .post('/assets')
      .set('authorization', `Bearer ${editor}`)
      .send({ name: 'NWU-S-999', type: 'sensor', status: 'ok', material: 'copper', diameter_mm: 42 });
    expect(r.status).toBe(201);
    expect(r.body.data.diameter_mm).toBe(42);
    expect(r.body.data.id).toBeTruthy();
  });

  it('rejects invalid body (400 with details)', async () => {
    const r = await request(app)
      .post('/assets')
      .set('authorization', `Bearer ${editor}`)
      .send({ type: 'sensor' });
    expect(r.status).toBe(400);
    expect(r.body.error.code).toBe('validation_error');
    expect(Array.isArray(r.body.error.details)).toBe(true);
  });
});
