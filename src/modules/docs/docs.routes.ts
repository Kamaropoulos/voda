import { Router, type Request, type Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import { openapiDocument } from '../../lib/openapi.js';

const router: Router = Router();

// Raw spec (auto-generated from the zod request validators).
router.get('/openapi.json', (_req: Request, res: Response) => {
  res.json(openapiDocument);
});

// Swagger UI at /docs (assets bundled by swagger-ui-dist; works offline).
router.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiDocument));

export default router;
