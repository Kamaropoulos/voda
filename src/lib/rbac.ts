import { Forbidden } from './errors.js';

export type Role = 'admin' | 'editor' | 'viewer';

export interface Ctx {
  tenantId: string;
  userId: string;
  role: Role;
}

export function requireRole(ctx: Ctx, ...roles: Role[]): void {
  if (!roles.includes(ctx.role)) throw new Forbidden();
}
