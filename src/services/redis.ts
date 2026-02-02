import Redis from 'ioredis';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: 3,
  enableReadyCheck: true
});

redis.on('error', (error) => {
  logger.error({ error }, 'Redis connection error');
});

redis.on('ready', () => {
  logger.info('Redis connection ready');
});
