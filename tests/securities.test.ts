import { describe, expect, it, vi } from 'vitest';
import {
  createMockSecurityPriceProvider,
  validateSecurityPrice,
  withSecurityPriceCache,
} from '../src/index.js';

// Synthetic instrument and price, invented for testing.
const raw = {
  instrument: ' TEST:FUND ',
  price: '250.50',
  currency: 'lkr',
  asOf: '2026-03-01T10:00:00Z',
};
const source = { provider: 'test', retrievedAt: '2026-03-01T10:00:00.000Z' };
const now = () => new Date('2026-03-01T10:30:00Z');

describe('validateSecurityPrice', () => {
  it('accepts and normalises a valid payload', () => {
    const r = validateSecurityPrice(raw, source);
    expect(r.ok && r.value).toEqual({
      instrument: 'TEST:FUND',
      price: '250.50',
      currency: 'LKR',
      asOf: '2026-03-01T10:00:00.000Z',
      source,
    });
  });

  it('keeps the instrument case as given', () => {
    const r = validateSecurityPrice({ ...raw, instrument: 'test:fund' }, source);
    expect(r.ok && r.value.instrument).toBe('test:fund');
  });

  it.each([
    [{ instrument: '' }],
    [{ instrument: '   ' }],
    [{ instrument: 'TWO WORDS' }],
    [{ instrument: 'X'.repeat(65) }],
    [{ instrument: 42 }],
    [{ price: '0' }],
    [{ price: '-1' }],
    [{ price: 'free' }],
    [{ currency: 'rupees' }],
    [{ asOf: '2026-03-01T10:00:00' }],
  ])('rejects %j', (patch) => {
    const r = validateSecurityPrice({ ...raw, ...patch }, source);
    expect(!r.ok && r.errors[0]?.code).toBe('invalid_response');
  });
});

describe('createMockSecurityPriceProvider', () => {
  it('returns validated quotes with synthetic attribution', async () => {
    const provider = createMockSecurityPriceProvider({ prices: { 'TEST:FUND': raw }, now });
    const r = await provider.getSecurityPrice('TEST:FUND');
    expect(r.ok && r.value).toMatchObject({
      instrument: 'TEST:FUND',
      source: { provider: 'mock-securities', retrievedAt: '2026-03-01T10:30:00.000Z' },
    });
    expect(provider.info.attribution).toMatch(/synthetic/i);
  });

  it('reports unknown instruments as not supported', async () => {
    const provider = createMockSecurityPriceProvider({ prices: {}, now });
    const r = await provider.getSecurityPrice('NOPE');
    expect(!r.ok && r.errors[0]?.code).toBe('not_supported');
  });

  it('rejects invalid payloads', async () => {
    const provider = createMockSecurityPriceProvider({
      prices: { BAD: { ...raw, price: '0' } },
      now,
    });
    const r = await provider.getSecurityPrice('BAD');
    expect(!r.ok && r.errors[0]?.code).toBe('invalid_response');
  });

  it('can simulate an outage', async () => {
    const provider = createMockSecurityPriceProvider({ prices: {}, failWith: new Error('down') });
    await expect(provider.getSecurityPrice('TEST:FUND')).rejects.toThrow('down');
  });
});

describe('withSecurityPriceCache', () => {
  it('serves a fresh quote from the cache and keys by instrument', async () => {
    const provider = createMockSecurityPriceProvider({
      prices: { 'TEST:FUND': raw, 'TEST:OTHER': { ...raw, instrument: 'TEST:OTHER' } },
      now,
    });
    const spy = vi.spyOn(provider, 'getSecurityPrice');
    const cached = withSecurityPriceCache(provider, { maxAgeMs: 3_600_000, now });

    await cached.getSecurityPrice('TEST:FUND');
    const again = await cached.getSecurityPrice('TEST:FUND');
    await cached.getSecurityPrice('TEST:OTHER');

    expect(again.ok).toBe(true);
    expect(spy).toHaveBeenCalledTimes(2);
    expect(cached.info).toBe(provider.info);
  });

  it('does not cache failures', async () => {
    const provider = createMockSecurityPriceProvider({ prices: {}, now });
    const spy = vi.spyOn(provider, 'getSecurityPrice');
    const cached = withSecurityPriceCache(provider, { maxAgeMs: 3_600_000, now });

    await cached.getSecurityPrice('NOPE');
    await cached.getSecurityPrice('NOPE');
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
