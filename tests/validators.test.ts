import { describe, expect, it } from 'vitest';
import {
  checkStaleness,
  normalizeDecimal,
  normalizeTimestamp,
  validateExchangeRate,
  validateMetalPrice,
} from '../src/index.js';

const source = { provider: 'test', retrievedAt: '2026-03-01T10:00:00.000Z' };

describe('normalizeDecimal', () => {
  it.each([
    ['12.50', '12.50'],
    [' 7 ', '7'],
    [42, '42'],
    [0.5, '0.5'],
  ])('normalises %j', (input, expected) => {
    expect(normalizeDecimal(input)).toBe(expected);
  });

  it.each(['1e5', 1e-7, Number.NaN, Infinity, '1,000', null, {}])('rejects %j', (input) => {
    expect(normalizeDecimal(input)).toBeUndefined();
  });
});

describe('normalizeTimestamp', () => {
  it('converts offsets to UTC', () => {
    expect(normalizeTimestamp('2026-03-01T15:30:00+05:30')).toBe('2026-03-01T10:00:00.000Z');
  });
  it('rejects timestamps without a timezone', () => {
    expect(normalizeTimestamp('2026-03-01T10:00:00')).toBeUndefined();
  });
});

describe('validateMetalPrice', () => {
  const raw = {
    metal: 'gold',
    pricePerGram: '5000',
    currency: 'lkr',
    asOf: '2026-03-01T10:00:00Z',
  };

  it('accepts and normalises a valid payload', () => {
    const r = validateMetalPrice(raw, source);
    expect(r.ok && r.value).toMatchObject({ currency: 'LKR', asOf: '2026-03-01T10:00:00.000Z' });
  });

  it.each([
    [{ metal: 'platinum' }],
    [{ pricePerGram: '-1' }],
    [{ pricePerGram: '0' }],
    [{ currency: 'rupees' }],
    [{ asOf: 'yesterday' }],
    [{ purity: '1.5' }],
  ])('rejects %j', (patch) => {
    const r = validateMetalPrice({ ...raw, ...patch }, source);
    expect(!r.ok && r.errors[0]?.code).toBe('invalid_response');
  });
});

describe('validateExchangeRate', () => {
  it('rejects identical currencies', () => {
    const r = validateExchangeRate(
      { base: 'USD', quote: 'USD', rate: '1', asOf: '2026-03-01T10:00:00Z' },
      source,
    );
    expect(r.ok).toBe(false);
  });
});

describe('checkStaleness', () => {
  const quote = { asOf: '2026-03-01T10:00:00Z', source };
  const at = (iso: string) => () => new Date(iso);

  it('accepts fresh quotes', () => {
    expect(checkStaleness(quote, 3_600_000, at('2026-03-01T10:30:00Z'))).toBeUndefined();
  });
  it('flags stale quotes', () => {
    expect(checkStaleness(quote, 3_600_000, at('2026-03-01T12:00:00Z'))?.code).toBe('stale');
  });
  it('rejects quotes dated in the future', () => {
    expect(checkStaleness(quote, 3_600_000, at('2026-03-01T09:00:00Z'))?.code).toBe(
      'invalid_response',
    );
  });
});
