import { validateExchangeRate } from '../../validators/index.js';
import type {
  Clock,
  CurrencyCode,
  ExchangeRateProvider,
  ExchangeRateQuote,
  ProviderInfo,
  ProviderResult,
} from '../../types/index.js';

export interface MockExchangeRateProviderOptions {
  /** Synthetic rates keyed by `${base}:${quote}`, as raw provider payloads. */
  rates: Record<string, Record<string, unknown>>;
  failWith?: Error;
  now?: Clock;
}

/**
 * In-memory exchange-rate provider for tests and local development. No external
 * currency provider has been selected; see docs/providers.md.
 */
export function createMockExchangeRateProvider(
  options: MockExchangeRateProviderOptions,
): ExchangeRateProvider {
  const info: ProviderInfo = {
    id: 'mock-fx',
    name: 'Mock exchange rates (synthetic)',
    attribution: 'Synthetic test data. Not market data.',
  };
  const now = options.now ?? (() => new Date());
  return {
    info,
    getExchangeRate(
      base: CurrencyCode,
      quote: CurrencyCode,
    ): Promise<ProviderResult<ExchangeRateQuote>> {
      if (options.failWith) return Promise.reject(options.failWith);
      const raw = options.rates[`${base}:${quote}`];
      if (!raw) {
        return Promise.resolve({
          ok: false,
          errors: [
            { code: 'not_supported', provider: info.id, message: `No ${base}/${quote} rate.` },
          ],
        });
      }
      return Promise.resolve(
        validateExchangeRate(raw, {
          provider: info.id,
          retrievedAt: now().toISOString(),
          attribution: info.attribution,
        }),
      );
    },
  };
}
