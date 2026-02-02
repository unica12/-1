import { env } from '../config/env.js';
import { redis } from './redis.js';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetInSeconds: number;
}

export const rateLimiter = async (key: string): Promise<RateLimitResult> => {
  const windowSeconds = env.RATE_LIMIT_WINDOW_SECONDS;
  const max = env.RATE_LIMIT_MAX;
  const redisKey = `rate:${key}`;

  const pipeline = redis.multi();
  pipeline.incr(redisKey);
  pipeline.ttl(redisKey);
  pipeline.expire(redisKey, windowSeconds, 'NX');
  const results = await pipeline.exec();

  const count = Number(results?.[0]?.[1] ?? 0);
  const ttl = Number(results?.[1]?.[1] ?? windowSeconds);

  return {
    allowed: count <= max,
    remaining: Math.max(max - count, 0),
    resetInSeconds: ttl > 0 ? ttl : windowSeconds
  };
};
