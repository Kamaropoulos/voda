import { Request, Response, NextFunction } from 'express';
import { reportsService } from './reports.service.js';

export const reportsController = {
  async assetSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.json({ success: true, data: await reportsService.assetSummary(req.ctx) });
    } catch (e) {
      next(e);
    }
  },
};
