import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { connectMongo } from '../src/db/mongo/client.js';
import { resetAndSeed } from '../src/db/seed.js';
import { env } from '../src/config/env.js';

beforeAll(async () => {
  await connectMongo();
  await resetAndSeed();
}, 60000);

async function mint(): Promise<string> {
  const r = await request(app)
    .post('/invites')
    .set('x-platform-admin-token', env.platformAdminToken);
  return r.body.data.invite_token as string;
}

describe('onboarding', () => {
  it('rejects invite mint without the platform token', async () => {
    const r = await request(app).post('/invites');
    expect(r.status).toBe(401);
  });

  it('creates a tenant with a valid invite, then rejects reuse', async () => {
    const token = await mint();
    const body = {
      invite_token: token,
      tenant: { name: 'Acme', slug: `acme-${Date.now()}` },
      admin_user: { name: 'Root', email: 'root@acme.test', password: 'pw123456' },
    };
    const first = await request(app).post('/tenants').send(body);
    expect(first.status).toBe(201);
    expect(first.body.data.tenant.slug).toBe(body.tenant.slug);

    const second = await request(app).post('/tenants').send(body);
    expect(second.status).toBe(401);
  });
});
