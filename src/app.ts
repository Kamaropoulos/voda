import express, { Application } from 'express';
import cors from 'cors';
import routes from './modules/index.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFound } from './middlewares/notFound.js';

const app: Application = express();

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
