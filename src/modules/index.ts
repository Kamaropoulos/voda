import { Router } from 'express';
import healthRoutes from './health/health.routes.js';
import authRoutes from './auth/auth.routes.js';
import assetsRoutes from './assets/assets.routes.js';
import { invitesRouter, tenantsRouter } from './tenants/tenants.routes.js';
import usersRoutes from './users/users.routes.js';

const router: Router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/assets', assetsRoutes);
router.use('/invites', invitesRouter);
router.use('/tenants', tenantsRouter);
router.use('/users', usersRoutes);

export default router;
