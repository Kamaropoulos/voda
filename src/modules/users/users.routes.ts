import { Router } from 'express';
import { authRequired } from '../../middlewares/auth.js';
import { usersController } from './users.controller.js';

const router: Router = Router();

router.use(authRequired);
router.get('/', usersController.list);
router.post('/', usersController.create);

export default router;
