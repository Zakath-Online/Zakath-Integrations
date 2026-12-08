/** Minimal key-value storage used by the quote cache. Implementations may be in-memory or shared. */
export interface QuoteCacheStore<T> {
  get(key: string): T | undefined;
  set(key: string, value: T): void;
  delete(key: string): void;
}

/**
 * In-memory store with least-recently-used eviction once `maxEntries` is reached.
 * Suitable for a single process; use a shared store for multiple instances.
 */
export function createMemoryStore<T>(maxEntries = 500): QuoteCacheStore<T> {
  if (!Number.isInteger(maxEntries) || maxEntries < 1) {
    throw new RangeError('maxEntries must be a positive integer.');
  }
  const entries = new Map<string, T>();
  return {
    get(key) {
      const value = entries.get(key);
      if (value !== undefined) {
        // Refresh recency: Map iteration order is insertion order.
        entries.delete(key);
        entries.set(key, value);
      }
      return value;
    },
    set(key, value) {
      entries.delete(key);
      entries.set(key, value);
      if (entries.size > maxEntries) {
        const oldest = entries.keys().next();
        if (!oldest.done) entries.delete(oldest.value);
      }
    },
    delete(key) {
      entries.delete(key);
    },
  };
}
