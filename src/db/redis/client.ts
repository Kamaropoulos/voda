import Redis from 'ioredis';
import { env } from '../../config/env.js';
import { logger } from '../../lib/logger.js';

export const redis = new Redis(env.redisUrl, { maxRetriesPerRequest: 1 });

redis.on('error', (e) => logger.error({ err: e }, 'redis error'));
