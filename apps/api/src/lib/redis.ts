import { Redis } from 'ioredis';
import type { Env } from '../config/env.js';
import type { Logger } from './logger.js';

export type RedisClient = Redis;

export function createRedis(env: Env, logger: Logger): RedisClient {
  const redis = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
    lazyConnect: true,
  });

  redis.on('error', (err: Error) => {
    logger.error({ err }, 'Redis connection error');
  });

  redis.on('connect', () => {
    logger.info('Redis connected');
  });

  return redis;
}

const REFRESH_PREFIX = 'auth:refresh:blacklist:';
const SESSION_PREFIX = 'auth:session:';
const RATE_PREFIX = 'rl:';

export class RedisStore {
  constructor(private readonly redis: RedisClient) {}

  async blacklistRefreshToken(jti: string, ttlSeconds: number): Promise<void> {
    await this.redis.set(`${REFRESH_PREFIX}${jti}`, '1', 'EX', Math.max(ttlSeconds, 1));
  }

  async isRefreshBlacklisted(jti: string): Promise<boolean> {
    const result = await this.redis.get(`${REFRESH_PREFIX}${jti}`);
    return result === '1';
  }

  async cacheSession(userId: string, payload: unknown, ttlSeconds: number): Promise<void> {
    await this.redis.set(
      `${SESSION_PREFIX}${userId}`,
      JSON.stringify(payload),
      'EX',
      Math.max(ttlSeconds, 1),
    );
  }

  async getSession<T = unknown>(userId: string): Promise<T | null> {
    const raw = await this.redis.get(`${SESSION_PREFIX}${userId}`);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  async clearSession(userId: string): Promise<void> {
    await this.redis.del(`${SESSION_PREFIX}${userId}`);
  }

  async incrRate(key: string, windowSeconds: number): Promise<number> {
    const fullKey = `${RATE_PREFIX}${key}`;
    const count = await this.redis.incr(fullKey);
    if (count === 1) {
      await this.redis.expire(fullKey, windowSeconds);
    }
    return count;
  }

  async ping(): Promise<boolean> {
    try {
      const result = await this.redis.ping();
      return result === 'PONG';
    } catch {
      return false;
    }
  }
}
