import type { DecimalString } from '../types/index.js';

const DECIMAL = /^-?\d+(\.\d+)?$/;

/** Exact definition: 1 troy ounce = 31.1034768 grams. */
export const GRAMS_PER_TROY_OUNCE: DecimalString = '31.1034768';

/**
 * Normalises a provider value to a plain decimal string.
 *
 * Strings must already be plain decimals. Numbers are accepted only when JavaScript
 * prints them without exponent notation, so no precision is silently invented or lost
 * in formatting. Anything else returns undefined.
 */
export function normalizeDecimal(value: unknown): DecimalString | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return DECIMAL.test(trimmed) ? trimmed : undefined;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    const text = String(value);
    return DECIMAL.test(text) ? text : undefined;
  }
  return undefined;
}

export function normalizeCurrency(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const code = value.trim().toUpperCase();
  return /^[A-Z]{3}$/.test(code) ? code : undefined;
}

/** Normalises a timestamp to UTC ISO-8601. Requires an explicit timezone. */
export function normalizeTimestamp(value: unknown): string | undefined {
  if (typeof value !== 'string' || !/(Z|[+-]\d{2}:\d{2})$/.test(value)) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}
