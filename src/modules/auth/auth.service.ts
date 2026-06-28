import bcrypt from 'bcryptjs';
import { and, eq } from 'drizzle-orm';
import { db } from '../../db/pg/client.js';
import { tenants, users } from '../../db/pg/schema.js';
import { Unauthorized } from '../../lib/errors.js';
import { signToken } from '../../lib/jwt.js';
import { env } from '../../config/env.js';
import type { Role } from '../../lib/rbac.js';

export async function login(slug: string, email: string, password: string) {
  const [tenant] = await db.select().from(tenants).where(eq(tenants.slug, slug));
  if (!tenant) throw new Unauthorized('invalid_credentials');

  const [user] = await db
    .select()
    .from(users)
    .where(and(eq(users.tenantId, tenant.id), eq(users.email, email)));
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new Unauthorized('invalid_credentials');
  }

  return {
    token: signToken({ sub: user.id, tenant_id: tenant.id, role: user.role as Role }),
    expires_in: env.jwtExpiresIn,
  };
}
