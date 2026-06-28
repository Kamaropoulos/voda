import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { Role } from './rbac.js';

export type JwtPayload = { sub: string; tenant_id: string; role: Role };

export function signToken(p: JwtPayload): string {
  return jwt.sign(p, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, env.jwtSecret) as JwtPayload;
}
