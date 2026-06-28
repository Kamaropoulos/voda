import { pino } from 'pino';
import { env } from '../config/env.js';

// Pretty output in dev; structured JSON in production. Silent under tests.
const pretty = env.nodeEnv !== 'production' && env.logLevel !== 'silent';

export const logger = pino({
  level: env.logLevel,
  ...(pretty
    ? { transport: { target: 'pino-pretty', options: { translateTime: 'HH:MM:ss', ignore: 'pid,hostname' } } }
    : {}),
});
