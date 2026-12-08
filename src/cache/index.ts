import type {
  FinancialDataProvider,
  SecurityPriceQuote,
} from '../providers/financial-data/index.js';
import type {
  Clock,
  ExchangeRateProvider,
  ExchangeRateQuote,
  MetalPriceProvider,
  MetalPriceQuote,
} from '../types/index.js';
import { createCachedFetch } from './cached-fetch.js';
import { createMemoryStore, type QuoteCacheStore } from './store.js';

export { createMemoryStore } from './store.js';
export type { QuoteCacheStore } from './store.js';

export interface CacheOptions<T> {
  /** Maximum age of a quote that may be served from the cache. */
  maxAgeMs: number;
  now?: Clock;
  /** Defaults to an in-memory store. */
  store?: QuoteCacheStore<T>;
}

/** Wraps a metal price provider with a freshness-aware cache. The provider's `info` is unchanged. */
export function withMetalPriceCache(
  provider: MetalPriceProvider,
  options: CacheOptions<MetalPriceQuote>,
): MetalPriceProvider {
  const cachedFetch = createCachedFetch<MetalPriceQuote>({
    maxAgeMs: options.maxAgeMs,
    store: options.store ?? createMemoryStore(),
    ...(options.now ? { now: options.now } : {}),
  });
  return {
    info: provider.info,
    getMetalPrice: (metal, currency, signal) =>
      cachedFetch(`${provider.info.id}:${metal}:${currency}`, () =>
        provider.getMetalPrice(metal, currency, signal),
      ),
  };
}

/** Wraps an exchange rate provider with a freshness-aware cache. The provider's `info` is unchanged. */
export function withExchangeRateCache(
  provider: ExchangeRateProvider,
  options: CacheOptions<ExchangeRateQuote>,
): ExchangeRateProvider {
  const cachedFetch = createCachedFetch<ExchangeRateQuote>({
    maxAgeMs: options.maxAgeMs,
    store: options.store ?? createMemoryStore(),
    ...(options.now ? { now: options.now } : {}),
  });
  return {
    info: provider.info,
    getExchangeRate: (base, quote, signal) =>
      cachedFetch(`${provider.info.id}:${base}:${quote}`, () =>
        provider.getExchangeRate(base, quote, signal),
      ),
  };
}

/** Wraps a security price provider with a freshness-aware cache. The provider's `info` is unchanged. */
export function withSecurityPriceCache(
  provider: FinancialDataProvider,
  options: CacheOptions<SecurityPriceQuote>,
): FinancialDataProvider {
  const cachedFetch = createCachedFetch<SecurityPriceQuote>({
    maxAgeMs: options.maxAgeMs,
    store: options.store ?? createMemoryStore(),
    ...(options.now ? { now: options.now } : {}),
  });
  return {
    info: provider.info,
    getSecurityPrice: (instrument, signal) =>
      cachedFetch(`${provider.info.id}:${instrument}`, () =>
        provider.getSecurityPrice(instrument, signal),
      ),
  };
}
