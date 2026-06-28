import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { requireRole, type Ctx, type Role } from '../../lib/rbac.js';
import { Conflict } from '../../lib/errors.js';
import { usersRepo } from './users.repository.js';

export const usersService = {
  list(ctx: Ctx) {
    requireRole(ctx, 'admin');
    return usersRepo.listByTenant(ctx.tenantId);
  },

  async create(
    ctx: Ctx,
    b: { name: string; email: string; role: Role; password: string }
  ) {
    requireRole(ctx, 'admin');
    try {
      const [u] = await usersRepo.insert({
        id: randomUUID(),
        tenantId: ctx.tenantId,
        name: b.name,
        email: b.email,
        role: b.role,
        passwordHash: await bcrypt.hash(b.password, 10),
      });
      return u;
    } catch {
      throw new Conflict('email already exists in tenant');
    }
  },
};
