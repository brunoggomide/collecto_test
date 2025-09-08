import { createClient } from 'redis';

const REDIS_URL = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

export const redis = createClient({ url: REDIS_URL });

redis.on('error', (err) => {
    console.error('❌ Redis error:', err);
});

export async function connectRedis(): Promise<void> {
    if (!redis.isOpen) {
        await redis.connect();
        console.log('✅ Redis connected');
    }
}

export async function redisGet(key: string): Promise<string | null> {
    return redis.get(key);
}

export async function redisSetEx(key: string, ttlSeconds: number, value: string): Promise<void> {
    await redis.setEx(key, ttlSeconds, value);
}

export async function redisDel(key: string): Promise<void> {
    await redis.del(key);
}

export function userCollectionKey(userId: number): string {
    return `user:collection:${userId}`;
}
