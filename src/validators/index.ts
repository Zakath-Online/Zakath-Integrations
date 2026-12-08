import { normalizeCurrency, normalizeDecimal, normalizeTimestamp } from '../normalizers/index.js';
import type { SecurityPriceQuote } from '../providers/financial-data/index.js';
import type {
  Clock,
  ExchangeRateQuote,
  MetalPriceQuote,
  ProviderError,
  ProviderResult,
  QuoteSource,
} from '../types/index.js';

function invalid(provider: string, message: string): ProviderResult<never> {
  return { ok: false, errors: [{ code: 'invalid_response', provider, message }] };
}

function isPositive(decimal: string): boolean {
  return !decimal.startsWith('-') && /[1-9]/.test(decimal);
}

/**
 * Validates and normalises an untrusted metal price payload. Providers must pass every
 * external response through this before returning it.
 */
export function validateMetalPrice(
  raw: Record<string, unknown>,
  source: QuoteSource,
): ProviderResult<MetalPriceQuote> {
  const p = source.provider;
  const metal = raw.metal;
  if (metal !== 'gold' && metal !== 'silver') return invalid(p, 'Unknown metal.');
  const pricePerGram = normalizeDecimal(raw.pricePerGram);
  if (!pricePerGram || !isPositive(pricePerGram))
    return invalid(p, 'Price must be a positive decimal.');
  const currency = normalizeCurrency(raw.currency);
  if (!currency) return invalid(p, 'Invalid currency code.');
  const asOf = normalizeTimestamp(raw.asOf);
  if (!asOf) return invalid(p, 'asOf must be an ISO timestamp with timezone.');

  const quote: MetalPriceQuote = { metal, pricePerGram, currency, asOf, source };
  if (raw.purity !== undefined) {
    const purity = normalizeDecimal(raw.purity);
    if (!purity || !isPositive(purity) || Number(purity) > 1) {
      return invalid(p, 'Purity must be a decimal fraction in (0, 1].');
    }
    quote.purity = purity;
  }
  return { ok: true, value: quote };
}

export function validateExchangeRate(
  raw: Record<string, unknown>,
  source: QuoteSource,
): ProviderResult<ExchangeRateQuote> {
  const p = source.provider;
  const base = normalizeCurrency(raw.base);
  const quote = normalizeCurrency(raw.quote);
  if (!base || !quote || base === quote) return invalid(p, 'Invalid currency pair.');
  const rate = normalizeDecimal(raw.rate);
  if (!rate || !isPositive(rate)) return invalid(p, 'Rate must be a positive decimal.');
  const asOf = normalizeTimestamp(raw.asOf);
  if (!asOf) return invalid(p, 'asOf must be an ISO timestamp with timezone.');
  return { ok: true, value: { base, quote, rate, asOf, source } };
}

const MAX_INSTRUMENT_LENGTH = 64;

/**
 * Validates and normalises an untrusted security price payload. The instrument is trimmed
 * but otherwise kept as given, because Zakath-Engine matches instruments exactly.
 */
export function validateSecurityPrice(
  raw: Record<string, unknown>,
  source: QuoteSource,
): ProviderResult<SecurityPriceQuote> {
  const p = source.provider;
  const instrument = typeof raw.instrument === 'string' ? raw.instrument.trim() : '';
  if (!instrument || instrument.length > MAX_INSTRUMENT_LENGTH || /\s/.test(instrument)) {
    return invalid(p, 'Instrument must be a non-empty identifier without spaces.');
  }
  const price = normalizeDecimal(raw.price);
  if (!price || !isPositive(price)) return invalid(p, 'Price must be a positive decimal.');
  const currency = normalizeCurrency(raw.currency);
  if (!currency) return invalid(p, 'Invalid currency code.');
  const asOf = normalizeTimestamp(raw.asOf);
  if (!asOf) return invalid(p, 'asOf must be an ISO timestamp with timezone.');
  return { ok: true, value: { instrument, price, currency, asOf, source } };
}

/** Returns a `stale` error if the quote is older than `maxAgeMs` (or dated in the future). */
export function checkStaleness(
  quote: { asOf: string; source: QuoteSource },
  maxAgeMs: number,
  now: Clock,
): ProviderError | undefined {
  const age = now().getTime() - new Date(quote.asOf).getTime();
  if (age > maxAgeMs) {
    return {
      code: 'stale',
      provider: quote.source.provider,
      message: `Quote from ${quote.asOf} is older than ${Math.round(maxAgeMs / 60_000)} minutes.`,
    };
  }
  if (age < -60_000) {
    return {
      code: 'invalid_response',
      provider: quote.source.provider,
      message: 'Quote is dated in the future.',
    };
  }
  return undefined;
}
