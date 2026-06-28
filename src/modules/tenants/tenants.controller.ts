import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validate, Unauthorized } from '../../lib/errors.js';
import { env } from '../../config/env.js';
import { mintInvite, onboardTenant } from './tenants.service.js';

export const OnboardBody = z.object({
  invite_token: z.string(),
  tenant: z.object({ name: z.string(), slug: z.string().regex(/^[a-z0-9-]+$/) }),
  admin_user: z.object({
    name: z.string(),
    email: z.string().email(),
    password: z.string().min(8),
  }),
});

export const tenantsController = {
  async mint(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (req.headers['x-platform-admin-token'] !== env.platformAdminToken) {
        throw new Unauthorized();
      }
      res.status(201).json({ success: true, data: await mintInvite() });
    } catch (e) {
      next(e);
    }
  },

  async onboard(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const b = validate(OnboardBody, req.body);
      const data = await onboardTenant(b.invite_token, b.tenant, b.admin_user);
      res.status(201).json({ success: true, data });
    } catch (e) {
      next(e);
    }
  },
};
