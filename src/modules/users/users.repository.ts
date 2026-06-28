import { eq } from 'drizzle-orm';
import { db } from '../../db/pg/client.js';
import { users } from '../../db/pg/schema.js';

export const usersRepo = {
  listByTenant(tenantId: string) {
    return db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.tenantId, tenantId));
  },

  insert(row: typeof users.$inferInsert) {
    return db
      .insert(users)
      .values(row)
      .returning({ id: users.id, name: users.name, email: users.email, role: users.role });
  },
};
