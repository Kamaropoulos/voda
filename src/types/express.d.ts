import type { Ctx } from '../lib/rbac.js';

declare global {
  namespace Express {
    interface Request {
      ctx: Ctx;
    }
  }
}

export {};
