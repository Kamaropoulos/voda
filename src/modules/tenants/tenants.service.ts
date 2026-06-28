import { randomBytes, randomUUID, createHash } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { and, eq, isNull } from 'drizzle-orm';
import { db } from '../../db/pg/client.js';
import { tenants, users, tenantInvites } from '../../db/pg/schema.js';
import { Unauthorized, Conflict } from '../../lib/errors.js';

const sha = (s: string): string => createHash('sha256').update(s).digest('hex');

export async function mintInvite(ttlHours = 24) {
  const raw = randomBytes(24).toString('hex');
  const expiresAt = new Date(Date.now() + ttlHours * 3_600_000);
  await db.insert(tenantInvites).values({ tokenHash: sha(raw), expiresAt });
  return { invite_token: raw, expires_at: expiresAt.toISOString() };
}

export async function onboardTenant(
  rawToken: string,
  t: { name: string; slug: string },
  admin: { name: string; email: string; password: string }
) {
  return db.transaction(async (tx) => {
    const [invite] = await tx
      .select()
      .from(tenantInvites)
      .where(and(eq(tenantInvites.tokenHash, sha(rawToken)), isNull(tenantInvites.usedAt)));
    if (!invite || invite.expiresAt < new Date()) throw new Unauthorized('invalid_invite');

    const tenantId = randomUUID();
    try {
      await tx.insert(tenants).values({ id: tenantId, name: t.name, slug: t.slug });
    } catch {
      throw new Conflict('slug already exists');
    }

    const passwordHash = await bcrypt.hash(admin.password, 10);
    await tx.insert(users).values({
      id: randomUUID(),
      tenantId,
      name: admin.name,
      email: admin.email,
      role: 'admin',
      passwordHash,
    });

    await tx
      .update(tenantInvites)
      .set({ usedAt: new Date(), usedByTenantId: tenantId })
      .where(eq(tenantInvites.id, invite.id));

    return {
      tenant: { id: tenantId, name: t.name, slug: t.slug },
      admin_user: { name: admin.name, email: admin.email, role: 'admin' },
    };
  });
}
