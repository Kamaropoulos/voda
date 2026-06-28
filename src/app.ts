import express, { Application } from 'express';
import cors from 'cors';
import { randomUUID } from 'node:crypto';
import { pinoHttp } from 'pino-http';
import routes from './modules/index.js';
import { logger } from './lib/logger.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFound } from './middlewares/notFound.js';

const app: Application = express();

// Request logging: per-request child logger on req.log, with a request id and
// the tenant context. Bearer token and platform-admin token are redacted.
app.use(
  pinoHttp({
    logger,
    genReqId: (req) => (req.headers['x-request-id'] as string) ?? randomUUID(),
    customProps: (req) => ({ tenantId: req.ctx?.tenantId }),
    autoLogging: { ignore: (req) => req.url === '/health' || req.url === '/health/ready' },
    redact: ['req.headers.authorization', 'req.headers["x-platform-admin-token"]'],
  })
);

// Global middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Feature routes
app.use('/', routes);

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;
