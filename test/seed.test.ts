import { describe, it, expect, beforeAll } from 'vitest';
import { db } from '../src/db/pg/client.js';
import { tenants, users } from '../src/db/pg/schema.js';
import { Asset } from '../src/db/mongo/asset.model.js';
import { connectMongo } from '../src/db/mongo/client.js';
import { runSeed, resetAndSeed } from '../src/db/seed.js';

beforeAll(async () => {
  await connectMongo();
  await resetAndSeed();
  await runSeed();
}, 60000);

describe('seed', () => {
  it('loads canonical data idempotently', async () => {
    expect((await db.select().from(tenants)).length).toBe(3);
    expect((await db.select().from(users)).length).toBe(11);
    expect(await Asset.countDocuments()).toBe(300);
  });
});
