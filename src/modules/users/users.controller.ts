import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validate } from '../../lib/errors.js';
import { usersService } from './users.service.js';

export const CreateBody = z.object({
  name: z.string(),
  email: z.string().email(),
  role: z.enum(['admin', 'editor', 'viewer']),
  password: z.string().min(8),
});

export const usersController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.json({ success: true, data: await usersService.list(req.ctx) });
    } catch (e) {
      next(e);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const b = validate(CreateBody, req.body);
      res.status(201).json({ success: true, data: await usersService.create(req.ctx, b) });
    } catch (e) {
      next(e);
    }
  },
};
