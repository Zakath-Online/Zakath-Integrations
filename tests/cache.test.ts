import { describe, expect, it, vi } from 'vitest';
import {
  createMemoryStore,
  createMockExchangeRateProvider,
  createMockGoldProvider,
  withExchangeRateCache,
  withMetalPriceCache,
  type MetalPriceProvider,
} from '../src/index.js';

const goldRaw = {
  metal: 'gold',
  pricePerGram: '5000',
  currency: 'LKR',
  asOf: '2026-03-01T10:00:00Z',
};
const HOUR = 3_600_000;

function clock(start: string) {
  let t = new Date(start).getTime();
  return { now: () => new Date(t), advance: (ms: number) => (t += ms) };
}

function spied(provider: MetalPriceProvider) {
  const spy = vi.spyOn(provider, 'getMetalPrice');
  return { provider, spy };
}

describe('createMemoryStore', () => {
  it('evicts the least recently used entry', () => {
    const store = createMemoryStore<number>(2);
    store.set('a', 1);
    store.set('b', 2);
    store.get('a');
    store.set('c', 3);
    expect(store.get('a')).toBe(1);
    expect(store.get('b')).toBeUndefined();
    expect(store.get('c')).toBe(3);
  });

  it('rejects an invalid size', () => {
    expect(() => createMemoryStore(0)).toThrow(RangeError);
  });
});

describe('withMetalPriceCache', () => {
  it('serves a fresh quote from the cache', async () => {
    const c = clock('2026-03-01T10:05:00Z');
    const { provider, spy } = spied(
      createMockGoldProvider({ prices: { 'gold:LKR': goldRaw }, now: c.now }),
    );
    const cached = withMetalPriceCache(provider, { maxAgeMs: HOUR, now: c.now });

    await cached.getMetalPrice('gold', 'LKR');
    const second = await cached.getMetalPrice('gold', 'LKR');

    expect(second.ok && second.value.pricePerGram).toBe('5000');
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('never serves a quote that has become stale', async () => {
    const c = clock('2026-03-01T10:05:00Z');
    const { provider, spy } = spied(
      createMockGoldProvider({ prices: { 'gold:LKR': goldRaw }, now: c.now }),
    );
    const cached = withMetalPriceCache(provider, { maxAgeMs: HOUR, now: c.now });

    await cached.getMetalPrice('gold', 'LKR');
    c.advance(2 * HOUR);
    await cached.getMetalPrice('gold', 'LKR');

    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('does not cache failures', async () => {
    const c = clock('2026-03-01T10:05:00Z');
    const { provider, spy } = spied(createMockGoldProvider({ prices: {}, now: c.now }));
    const cached = withMetalPriceCache(provider, { maxAgeMs: HOUR, now: c.now });

    const first = await cached.getMetalPrice('gold', 'LKR');
    await cached.getMetalPrice('gold', 'LKR');

    expect(first.ok).toBe(false);
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('does not cache a quote that is already stale', async () => {
    const c = clock('2026-03-01T15:00:00Z');
    const { provider, spy } = spied(
      createMockGoldProvider({ prices: { 'gold:LKR': goldRaw }, now: c.now }),
    );
    const cached = withMetalPriceCache(provider, { maxAgeMs: HOUR, now: c.now });

    await cached.getMetalPrice('gold', 'LKR');
    await cached.getMetalPrice('gold', 'LKR');

    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('shares one request between concurrent callers', async () => {
    const c = clock('2026-03-01T10:05:00Z');
    const { provider, spy } = spied(
      createMockGoldProvider({ prices: { 'gold:LKR': goldRaw }, now: c.now }),
    );
    const cached = withMetalPriceCache(provider, { maxAgeMs: HOUR, now: c.now });

    const [a, b] = await Promise.all([
      cached.getMetalPrice('gold', 'LKR'),
      cached.getMetalPrice('gold', 'LKR'),
    ]);

    expect(a).toEqual(b);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('keeps entries separate per metal and currency', async () => {
    const c = clock('2026-03-01T10:05:00Z');
    const prices = {
      'gold:LKR': goldRaw,
      'gold:USD': { ...goldRaw, currency: 'USD', pricePerGram: '17' },
    };
    const cached = withMetalPriceCache(createMockGoldProvider({ prices, now: c.now }), {
      maxAgeMs: HOUR,
      now: c.now,
    });

    const lkr = await cached.getMetalPrice('gold', 'LKR');
    const usd = await cached.getMetalPrice('gold', 'USD');

    expect(lkr.ok && lkr.value.pricePerGram).toBe('5000');
    expect(usd.ok && usd.value.pricePerGram).toBe('17');
  });

  it('keeps the provider info unchanged', () => {
    const provider = createMockGoldProvider({ prices: {} });
    expect(withMetalPriceCache(provider, { maxAgeMs: HOUR }).info).toBe(provider.info);
  });
});

describe('withExchangeRateCache', () => {
  it('serves a fresh rate from the cache', async () => {
    const c = clock('2026-03-01T10:05:00Z');
    const provider = createMockExchangeRateProvider({
      rates: {
        'USD:LKR': { base: 'USD', quote: 'LKR', rate: '300', asOf: '2026-03-01T10:00:00Z' },
      },
      now: c.now,
    });
    const spy = vi.spyOn(provider, 'getExchangeRate');
    const cached = withExchangeRateCache(provider, { maxAgeMs: HOUR, now: c.now });

    await cached.getExchangeRate('USD', 'LKR');
    const second = await cached.getExchangeRate('USD', 'LKR');

    expect(second.ok && second.value.rate).toBe('300');
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
