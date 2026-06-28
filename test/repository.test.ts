import { describe, it, expect, beforeAll } from 'vitest';
import { connectMongo } from '../src/db/mongo/client.js';
import { resetAndSeed } from '../src/db/seed.js';
import { assetRepo } from '../src/db/mongo/asset.repository.js';

const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';

beforeAll(async () => {
  await connectMongo();
  await resetAndSeed();
}, 60000);

describe('assetRepo isolation', () => {
  it('list is scoped to tenant', async () => {
    const rows = await assetRepo.list(A, {}, 1, 1000);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((r) => r.tenant_id === A)).toBe(true);
  });

  it('findById of another tenant returns null', async () => {
    const [one] = await assetRepo.list(B, {}, 1, 1);
    expect(await assetRepo.findById(A, one._id as string)).toBeNull();
  });
});
