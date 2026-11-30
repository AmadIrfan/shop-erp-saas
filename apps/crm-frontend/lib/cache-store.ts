/**
 * High-performance In-Memory Read-Through Cache Layer.
 * Avoids repetitive PostgreSQL database queries for static & setup metadata.
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  tags?: string[];
}

class MemoryCacheStore {
  private cache = new Map<string, CacheEntry<unknown>>();

  /**
   * Retrieves a cached value by key, auto-expiring stale items.
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return entry.value as T;
  }

  /**
   * Caches a value with a configurable Time-To-Live (TTL in seconds).
   */
  set<T>(key: string, value: T, ttlSeconds = 300, tags: string[] = []): void {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
      tags,
    });
  }

  /**
   * Invalidates all cache entries carrying a specific tag (e.g. 'setup_meta').
   */
  invalidateTag(tag: string): void {
    for (const [key, entry] of this.cache.entries()) {
      if (entry.tags && entry.tags.includes(tag)) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Deletes a single key.
   */
  delete(key: string): void {
    this.cache.delete(key);
  }

  /**
   * Purges all keys.
   */
  clear(): void {
    this.cache.clear();
  }
}

export const memoryCache = new MemoryCacheStore();

