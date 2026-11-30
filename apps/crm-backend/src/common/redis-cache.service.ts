import { Injectable, OnModuleDestroy } from "@nestjs/common";
import Redis from "ioredis";

interface MemoryEntry {
  value: string;
  expiresAt: number;
}

/**
 * Redis-backed cache service with automatic in-memory TTL fallback
 * when a local Redis server is not running (e.g. standalone Electron mode).
 */
@Injectable()
export class RedisCacheService implements OnModuleDestroy {
  private client: Redis | null = null;
  private redisAvailable = false;
  private readonly memoryCache = new Map<string, MemoryEntry>();

  constructor() {
    const redisUrl = process.env.REDIS_URL;
    if (redisUrl) {
      this.initRedis(redisUrl);
    }
  }

  private initRedis(url: string) {
    try {
      this.client = new Redis(url, {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        connectTimeout: 1500,
        enableOfflineQueue: false,
      });

      this.client.on("ready", () => {
        this.redisAvailable = true;
      });
      this.client.on("error", () => {
        this.redisAvailable = false;
      });
      this.client.connect().catch(() => {
        this.redisAvailable = false;
      });
    } catch {
      this.redisAvailable = false;
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (this.client && this.redisAvailable) {
      try {
        const raw = await this.client.get(key);
        return raw ? (JSON.parse(raw) as T) : null;
      } catch {
        this.redisAvailable = false;
      }
    }

    const entry = this.memoryCache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.memoryCache.delete(key);
      return null;
    }
    return JSON.parse(entry.value) as T;
  }

  async set<T>(key: string, value: T, ttlSeconds = 120): Promise<void> {
    const serialized = JSON.stringify(value);
    if (this.client && this.redisAvailable) {
      try {
        await this.client.set(key, serialized, "EX", ttlSeconds);
        return;
      } catch {
        this.redisAvailable = false;
      }
    }

    this.memoryCache.set(key, {
      value: serialized,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  async invalidatePrefix(prefix: string): Promise<void> {
    if (this.client && this.redisAvailable) {
      try {
        const keys = await this.client.keys(`${prefix}*`);
        if (keys.length > 0) {
          await this.client.del(...keys);
        }
      } catch {
        this.redisAvailable = false;
      }
    }

    for (const key of this.memoryCache.keys()) {
      if (key.startsWith(prefix)) {
        this.memoryCache.delete(key);
      }
    }
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.quit().catch(() => undefined);
    }
  }
}
