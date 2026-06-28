import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authController } from './auth.controller.js';
import { env } from '../../config/env.js';

// Brute-force guard on the only credential endpoint.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.nodeEnv === 'test',
  message: { success: false, error: { code: 'rate_limited', message: 'Too many login attempts' } },
});

const router: Router = Router();

router.post('/login', loginLimiter, authController.login);

export default router;
