import { Router } from 'express';
import { tenantsController } from './tenants.controller.js';

// Platform-admin: mint a single-use invite.
export const invitesRouter: Router = Router();
invitesRouter.post('/', tenantsController.mint);

// Invite-gated: create a tenant + its first admin user.
export const tenantsRouter: Router = Router();
tenantsRouter.post('/', tenantsController.onboard);
