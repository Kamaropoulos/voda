import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { connectMongo } from '../src/db/mongo/client.js';
import { resetAndSeed } from '../src/db/seed.js';
import { tokenFor } from './helpers.js';

let admin: string;
let viewer: string;

beforeAll(async () => {
  await connectMongo();
  await resetAndSeed();
  admin = await tokenFor('northwind-utilities', 'amelia@northwind.test');
  viewer = await tokenFor('northwind-utilities', 'declan@northwind.test');
}, 60000);

describe('/users', () => {
  it('admin lists only own-tenant users', async () => {
    const r = await request(app).get('/users').set('authorization', `Bearer ${admin}`);
    expect(r.status).toBe(200);
    expect(r.body.data.length).toBe(4);
    expect(r.body.data.every((u: { email: string }) => u.email.endsWith('@northwind.test'))).toBe(true);
  });

  it('viewer forbidden', async () => {
    const r = await request(app).get('/users').set('authorization', `Bearer ${viewer}`);
    expect(r.status).toBe(403);
  });

  it('admin creates a user in own tenant', async () => {
    const r = await request(app)
      .post('/users')
      .set('authorization', `Bearer ${admin}`)
      .send({ name: 'New Hire', email: `hire-${Date.now()}@northwind.test`, role: 'viewer', password: 'pw123456' });
    expect(r.status).toBe(201);
    expect(r.body.data.role).toBe('viewer');
    expect(r.body.data.id).toBeTruthy();
  });
});
