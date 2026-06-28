import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validate } from '../../lib/errors.js';
import { assetsService } from './assets.service.js';

export const ListQuery = z.object({
  type: z.string().optional(),
  status: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const CreateBody = z
  .object({
    name: z.string(),
    type: z.string(),
    status: z.string(),
    lat: z.number().optional(),
    lng: z.number().optional(),
    installed_at: z.string().optional(),
  })
  .passthrough();

export const PatchBody = CreateBody.partial();

export const assetsController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const q = validate(ListQuery, req.query);
      const result = await assetsService.list(
        req.ctx,
        { type: q.type, status: q.status },
        q.page,
        q.limit
      );
      res.json({ success: true, ...result });
    } catch (e) {
      next(e);
    }
  },

  async get(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.json({ success: true, data: await assetsService.get(req.ctx, req.params.id) });
    } catch (e) {
      next(e);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const body = validate(CreateBody, req.body);
      res.status(201).json({ success: true, data: await assetsService.create(req.ctx, body) });
    } catch (e) {
      next(e);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const body = validate(PatchBody, req.body);
      res.json({ success: true, data: await assetsService.update(req.ctx, req.params.id, body) });
    } catch (e) {
      next(e);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await assetsService.remove(req.ctx, req.params.id);
      res.status(204).end();
    } catch (e) {
      next(e);
    }
  },
};
