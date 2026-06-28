import { Router } from 'express';
import { authRequired } from '../../middlewares/auth.js';
import { assetsController } from './assets.controller.js';

const router: Router = Router();

router.use(authRequired);
router.get('/', assetsController.list);
router.post('/', assetsController.create);
router.get('/:id', assetsController.get);
router.patch('/:id', assetsController.update);
router.delete('/:id', assetsController.remove);

export default router;
