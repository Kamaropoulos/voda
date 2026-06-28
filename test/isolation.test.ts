import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { connectMongo } from '../src/db/mongo/client.js';
import { resetAndSeed } from '../src/db/seed.js';
import { assetRepo } from '../src/db/mongo/asset.repository.js';
import { tokenFor } from './helpers.js';

const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';

let tokenA: string;
let tokenAEditor: string;
let bAssetId: string;

beforeAll(async () => {
  await connectMongo();
  await resetAndSeed();
  tokenA = await tokenFor('northwind-utilities', 'amelia@northwind.test');
  tokenAEditor = await tokenFor('northwind-utilities', 'sam@northwind.test');
  const [b] = await assetRepo.list(B, {}, 1, 1);
  bAssetId = b._id as string;
}, 60000);

describe('tenant isolation', () => {
  it('list returns only the caller tenant assets', async () => {
    const r = await request(app).get('/assets?limit=100').set('authorization', `Bearer ${tokenA}`);
    expect(r.status).toBe(200);
    expect(r.body.data.every((a: { tenant_id: string }) => a.tenant_id === A)).toBe(true);
  });

  it('requires auth (401 without token)', async () => {
    const r = await request(app).get('/assets');
    expect(r.status).toBe(401);
  });

  it('GET another tenant asset -> 404', async () => {
    const r = await request(app).get(`/assets/${bAssetId}`).set('authorization', `Bearer ${tokenA}`);
    expect(r.status).toBe(404);
  });

  it('PATCH another tenant asset -> 404, leaves it unchanged', async () => {
    const r = await request(app)
      .patch(`/assets/${bAssetId}`)
      .set('authorization', `Bearer ${tokenAEditor}`)
      .send({ status: 'critical' });
    expect(r.status).toBe(404);
    const still = await assetRepo.findById(B, bAssetId);
    expect(still!.status).not.toBe('critical');
  });

  it('DELETE another tenant asset -> 404, still present', async () => {
    const r = await request(app)
      .delete(`/assets/${bAssetId}`)
      .set('authorization', `Bearer ${tokenAEditor}`);
    expect(r.status).toBe(404);
    expect(await assetRepo.findById(B, bAssetId)).not.toBeNull();
  });

  it('report is scoped to the caller tenant', async () => {
    const r = await request(app)
      .get('/reports/asset-summary')
      .set('authorization', `Bearer ${tokenA}`);
    expect(r.body.data.tenant.id).toBe(A);
  });
});
