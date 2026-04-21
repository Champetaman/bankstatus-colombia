import type { FastifyInstance } from 'fastify';

export async function withCache<T>(
  app: FastifyInstance,
  cacheKey: string,
  ttlSeconds: number,
  factory: () => Promise<T>,
): Promise<T> {
  if (!app.redis) {
    return factory();
  }

  const cached = await app.redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached) as T;
  }

  const payload = await factory();
  await app.redis.set(cacheKey, JSON.stringify(payload), 'EX', ttlSeconds);
  return payload;
}
