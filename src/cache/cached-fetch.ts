import { checkStaleness } from '../validators/index.js';
import type { Clock, ProviderResult, QuoteSource } from '../types/index.js';
import type { QuoteCacheStore } from './store.js';

type Quote = { asOf: string; source: QuoteSource };

export interface QuoteCacheOptions<T> {
  /** Cached quotes older than this are never served; the provider is asked again. */
  maxAgeMs: number;
  now?: Clock;
  store: QuoteCacheStore<T>;
}

/**
 * Serves a fresh cached quote when one exists, otherwise fetches. Successful results
 * are cached; failures are not. Concurrent requests for the same key share one fetch.
 */
export function createCachedFetch<T extends Quote>(options: QuoteCacheOptions<T>) {
  const now = options.now ?? (() => new Date());
  const inFlight = new Map<string, Promise<ProviderResult<T>>>();

  return async function cachedFetch(
    key: string,
    fetch: () => Promise<ProviderResult<T>>,
  ): Promise<ProviderResult<T>> {
    const cached = options.store.get(key);
    if (cached) {
      if (!checkStaleness(cached, options.maxAgeMs, now)) return { ok: true, value: cached };
      options.store.delete(key);
    }

    const pending = inFlight.get(key);
    if (pending) return pending;

    const request = fetch()
      .then((result) => {
        if (result.ok && !checkStaleness(result.value, options.maxAgeMs, now)) {
          options.store.set(key, result.value);
        }
        return result;
      })
      .finally(() => inFlight.delete(key));
    inFlight.set(key, request);
    return request;
  };
}
