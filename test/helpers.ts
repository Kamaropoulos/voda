import request from 'supertest';
import app from '../src/app.js';

export async function tokenFor(slug: string, email: string, password = 'password'): Promise<string> {
  const r = await request(app).post('/auth/login').send({ slug, email, password });
  return r.body.data.token as string;
}
