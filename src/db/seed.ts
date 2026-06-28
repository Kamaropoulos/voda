import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import bcrypt from 'bcryptjs';
import { db } from './pg/client.js';
import { tenants, users, tenantInvites } from './pg/schema.js';
import { Asset } from './mongo/asset.model.js';
import { connectMongo } from './mongo/client.js';
import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';

const here = dirname(fileURLToPath(import.meta.url));
const seedsDir = resolve(here, '../../seeds');

// Parse the INSERT ... VALUES rows from the provided SQL (schema statements ignored).
function parseTuples(sql: string, table: string): string[][] {
  const re = new RegExp(`INSERT INTO ${table}[^;]*?VALUES([\\s\\S]*?);`, 'i');
  const block = sql.match(re)?.[1] ?? '';
  return [...block.matchAll(/\(([^)]*)\)/g)].map((m) =>
    m[1].split(',').map((c) => c.trim().replace(/^'(.*)'$/, '$1'))
  );
}

export async function runSeed(): Promise<void> {
  const sql = readFileSync(resolve(seedsDir, 'tenants.seed.sql'), 'utf8');

  const tRows = parseTuples(sql, 'tenants').map(([id, name, slug, createdAt]) => ({
    id,
    name,
    slug,
    createdAt: new Date(createdAt),
  }));
  if (tRows.length) await db.insert(tenants).values(tRows).onConflictDoNothing();

  const hash = await bcrypt.hash(env.devSeedPassword, 10);
  const uRows = parseTuples(sql, 'users').map(([id, tenantId, name, email, role, createdAt]) => ({
    id,
    tenantId,
    name,
    email,
    role,
    passwordHash: hash,
    createdAt: new Date(createdAt),
  }));
  if (uRows.length) await db.insert(users).values(uRows).onConflictDoNothing();

  const assets = JSON.parse(
    readFileSync(resolve(seedsDir, 'assets.seed.json'), 'utf8')
  ) as Array<{ id: string; [k: string]: unknown }>;
  await Asset.bulkWrite(
    assets.map(({ id, ...rest }) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { _id: id, ...rest } },
        upsert: true,
      },
    }))
  );

  logger.info(
    { tenants: tRows.length, users: uRows.length, assets: assets.length },
    'seed complete'
  );
}

/**
 * Reset both stores to the canonical seed state. Intended for tests, which need
 * a deterministic baseline that `runSeed` (upsert-only) does not guarantee once
 * rows have been created. Tenants cascade-delete their users.
 */
export async function resetAndSeed(): Promise<void> {
  await db.delete(tenantInvites);
  await db.delete(tenants); // cascades to users
  await Asset.deleteMany({});
  await runSeed();
}

// CLI entry
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await connectMongo();
  await runSeed();
  process.exit(0);
}
