import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { connectMongo } from '../src/db/mongo/client.js';
import { resetAndSeed } from '../src/db/seed.js';

beforeAll(async () => {
  await connectMongo();
  await resetAndSeed();
}, 60000);

describe('POST /auth/login', () => {
  it('returns a JWT for valid creds', async () => {
    const r = await request(app)
      .post('/auth/login')
      .send({ slug: 'northwind-utilities', email: 'amelia@northwind.test', password: 'password' });
    expect(r.status).toBe(200);
    expect(r.body.data.token).toBeTruthy();
  });

  it('401 on bad password', async () => {
    const r = await request(app)
      .post('/auth/login')
      .send({ slug: 'northwind-utilities', email: 'amelia@northwind.test', password: 'nope' });
    expect(r.status).toBe(401);
    expect(r.body.error.code).toBe('unauthorized');
  });
});
