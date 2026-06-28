import { Router } from 'express';
import { authRequired } from '../../middlewares/auth.js';
import { reportsController } from './reports.controller.js';

const router: Router = Router();

router.use(authRequired);
router.get('/asset-summary', reportsController.assetSummary);

export default router;
