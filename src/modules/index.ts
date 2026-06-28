import { Router } from 'express';
import healthRoutes from './health/health.routes.js';
import authRoutes from './auth/auth.routes.js';
import assetsRoutes from './assets/assets.routes.js';
import { invitesRouter, tenantsRouter } from './tenants/tenants.routes.js';
import usersRoutes from './users/users.routes.js';
import reportsRoutes from './reports/reports.routes.js';
import docsRoutes from './docs/docs.routes.js';
import { setOnAssetWrite } from './assets/assets.service.js';
import { reportCache } from './reports/reports.cache.js';

// asset writes invalidate the tenant's cached report.
setOnAssetWrite((tenantId) => reportCache.invalidate(tenantId));

const router: Router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/assets', assetsRoutes);
router.use('/invites', invitesRouter);
router.use('/tenants', tenantsRouter);
router.use('/users', usersRoutes);
router.use('/reports', reportsRoutes);
router.use('/', docsRoutes); // /docs (Swagger UI) + /openapi.json

export default router;
