import Redis from 'ioredis';
import { env } from '../config/env';
import { logger } from './logger';

export const redis = new Redis(env.REDIS_URL, {
  lazyConnect: true,
  maxRetriesPerRequest: 2,
  enableReadyCheck: false,
});

redis.on('error', err => {
  logger.warn({ err: err.message }, 'Redis connection warning');
});

export async function connectRedis(): Promise<boolean> {
  try {
    await redis.connect();
    await redis.ping();
    logger.info('Redis connected');
    return true;
  } catch (err) {
    logger.warn({ err }, 'Redis unavailable — running with graceful cache bypass');
    return false;
  }
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    if (redis.status !== 'ready') return null;
    const raw = await redis.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: unknown, ttlSec = 300): Promise<void> {
  try {
    if (redis.status !== 'ready') return;
    await redis.set(key, JSON.stringify(value), 'EX', ttlSec);
  } catch {
    // Non-fatal
  }
}

export function getIsoWeekKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export async function leaderboardIncrement(
  roomId: string,
  userId: string,
  points: number,
  dedupKey?: string,
): Promise<void> {
  try {
    if (redis.status !== 'ready') return;
    if (dedupKey) {
      const first = await redis.set(`lb:dedup:${dedupKey}`, '1', 'EX', 60 * 60 * 24, 'NX');
      if (!first) return; // Already applied for this submission
    }
    const wk = getIsoWeekKey();
    await redis.zincrby(`lb:${roomId}:week:${wk}`, points, userId);
    await redis.zincrby(`lb:${roomId}:all`, points, userId);
    await redis.expire(`lb:${roomId}:week:${wk}`, 60 * 60 * 24 * 14);
  } catch {
    // Non-fatal; DB ledger remains source of truth
  }
}

export async function leaderboardFetch(
  roomId: string,
  window: 'week' | 'all',
  limit = 50,
): Promise<Array<{ userId: string; score: number }> | null> {
  try {
    if (redis.status !== 'ready') return null;
    const key = window === 'week' ? `lb:${roomId}:week:${getIsoWeekKey()}` : `lb:${roomId}:all`;
    const rows = await redis.zrevrange(key, 0, limit - 1, 'WITHSCORES');
    if (!rows.length) return null;
    const out: Array<{ userId: string; score: number }> = [];
    for (let i = 0; i < rows.length; i += 2) {
      out.push({ userId: rows[i], score: Number(rows[i + 1]) });
    }
    return out;
  } catch {
    return null;
  }
}
