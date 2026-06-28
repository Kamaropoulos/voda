import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../lib/jwt.js';
import { Unauthorized } from '../lib/errors.js';

export function authRequired(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    next(new Unauthorized());
    return;
  }
  try {
    const p = verifyToken(header.slice(7));
    req.ctx = { tenantId: p.tenant_id, userId: p.sub, role: p.role };
    next();
  } catch {
    next(new Unauthorized());
  }
}
