import { describe, it, expect } from 'vitest';
import type { Request, Response } from 'express';
import { authRequired } from '../src/middlewares/auth.js';
import { Unauthorized } from '../src/lib/errors.js';
import { signToken } from '../src/lib/jwt.js';

function run(headers: Record<string, string>) {
  const req = { headers } as unknown as Request;
  let err: unknown;
  authRequired(req, {} as Response, (e?: unknown) => {
    err = e;
  });
  return { req, err };
}

describe('authRequired', () => {
  it('rejects a missing token', () => {
    const { err } = run({});
    expect(err).toBeInstanceOf(Unauthorized);
  });

  it('rejects a malformed token', () => {
    const { err } = run({ authorization: 'Bearer not-a-jwt' });
    expect(err).toBeInstanceOf(Unauthorized);
  });

  it('sets req.ctx from a valid token', () => {
    const token = signToken({ sub: 'u1', tenant_id: 't1', role: 'editor' });
    const { req, err } = run({ authorization: `Bearer ${token}` });
    expect(err).toBeUndefined();
    expect(req.ctx).toEqual({ tenantId: 't1', userId: 'u1', role: 'editor' });
  });
});
