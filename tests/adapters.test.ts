import { describe, expect, it } from 'vitest';
import {
  createMockExchangeRateProvider,
  createMockGoldProvider,
  firstFreshQuote,
  type MetalPriceQuote,
} from '../src/index.js';

const now = () => new Date('2026-03-01T10:10:00Z');
const goldRaw = {
  metal: 'gold',
  pricePerGram: '5000',
  currency: 'LKR',
  asOf: '2026-03-01T10:00:00Z',
};
const options = { timeoutMs: 50, maxAgeMs: 3_600_000, now };

const source = (provider: ReturnType<typeof createMockGoldProvider>) => ({
  provider: provider.info.id,
  fetch: () => provider.getMetalPrice('gold', 'LKR'),
});

describe('firstFreshQuote', () => {
  it('returns the first valid, fresh quote', async () => {
    const r = await firstFreshQuote(
      [source(createMockGoldProvider({ prices: { 'gold:LKR': goldRaw }, now }))],
      options,
    );
    expect(r.ok && r.value.pricePerGram).toBe('5000');
  });

  it('falls back when a provider is down', async () => {
    const down = createMockGoldProvider({ prices: {}, failWith: new Error('ECONNRESET'), now });
    const up = createMockGoldProvider({ prices: { 'gold:LKR': goldRaw }, now });
    const r = await firstFreshQuote([source(down), source(up)], options);
    expect(r.ok).toBe(true);
  });

  it('falls back past stale data', async () => {
    const stale = createMockGoldProvider({
      prices: { 'gold:LKR': { ...goldRaw, asOf: '2026-02-01T00:00:00Z' } },
      now,
    });
    const fresh = createMockGoldProvider({ prices: { 'gold:LKR': goldRaw }, now });
    const r = await firstFreshQuote([source(stale), source(fresh)], options);
    expect(r.ok && r.value.asOf).toBe('2026-03-01T10:00:00.000Z');
  });

  it('times out slow providers', async () => {
    const slow = {
      provider: 'slow',
      fetch: () => new Promise<never>(() => undefined),
    };
    const r = await firstFreshQuote<MetalPriceQuote>([slow], options);
    expect(!r.ok && r.errors.map((e) => e.code)).toEqual(['timeout']);
  });

  it('returns every error when all sources fail', async () => {
    const down = createMockGoldProvider({ prices: {}, failWith: new Error('down'), now });
    const missing = createMockGoldProvider({ prices: {}, now });
    const r = await firstFreshQuote([source(down), source(missing)], options);
    expect(!r.ok && r.errors.map((e) => e.code)).toEqual(['unavailable', 'not_supported']);
  });
});

describe('mock exchange-rate provider', () => {
  it('validates its payloads', async () => {
    const fx = createMockExchangeRateProvider({
      rates: {
        'USD:LKR': { base: 'USD', quote: 'LKR', rate: 'abc', asOf: '2026-03-01T10:00:00Z' },
      },
      now,
    });
    const r = await fx.getExchangeRate('USD', 'LKR');
    expect(!r.ok && r.errors[0]?.code).toBe('invalid_response');
  });
});
