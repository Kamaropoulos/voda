import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validate } from '../../lib/errors.js';
import { login } from './auth.service.js';

export const LoginSchema = z.object({
  slug: z.string(),
  email: z.string().email(),
  password: z.string(),
});

export const authController = {
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { slug, email, password } = validate(LoginSchema, req.body);
      res.status(200).json({ success: true, data: await login(slug, email, password) });
    } catch (e) {
      next(e);
    }
  },
};
