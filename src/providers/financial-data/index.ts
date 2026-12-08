import { validateSecurityPrice } from '../../validators/index.js';
import type {
  Clock,
  CurrencyCode,
  DecimalString,
  IsoDateTime,
  ProviderInfo,
  ProviderResult,
  QuoteSource,
} from '../../types/index.js';

/**
 * Planned: securities and fund pricing for share and investment valuation.
 *
 * Only a synthetic mock exists. No real provider is selected or implemented. How share holdings are
 * valued for Zakat is itself awaiting scholarly review (see Zakath-Methodologies,
 * asset-categories/shares-and-investments.md), so this contract may change.
 */
export interface SecurityPriceQuote {
  /** Exchange-qualified symbol or ISIN. */
  instrument: string;
  price: DecimalString;
  currency: CurrencyCode;
  asOf: IsoDateTime;
  source: QuoteSource;
}

export interface FinancialDataProvider {
  readonly info: ProviderInfo;
  getSecurityPrice(
    instrument: string,
    signal?: AbortSignal,
  ): Promise<ProviderResult<SecurityPriceQuote>>;
}

export interface MockSecurityPriceProviderOptions {
  /** Synthetic prices keyed by instrument, as raw provider payloads. */
  prices: Record<string, Record<string, unknown>>;
  failWith?: Error;
  now?: Clock;
}

/**
 * In-memory security price provider for tests and local development. No real financial
 * data provider has been selected; see docs/providers.md.
 */
export function createMockSecurityPriceProvider(
  options: MockSecurityPriceProviderOptions,
): FinancialDataProvider {
  const info: ProviderInfo = {
    id: 'mock-securities',
    name: 'Mock security prices (synthetic)',
    attribution: 'Synthetic test data. Not market data.',
  };
  const now = options.now ?? (() => new Date());
  return {
    info,
    getSecurityPrice(instrument: string): Promise<ProviderResult<SecurityPriceQuote>> {
      if (options.failWith) return Promise.reject(options.failWith);
      const raw = options.prices[instrument];
      if (!raw) {
        return Promise.resolve({
          ok: false,
          errors: [
            { code: 'not_supported', provider: info.id, message: `No price for ${instrument}.` },
          ],
        });
      }
      return Promise.resolve(
        validateSecurityPrice(raw, {
          provider: info.id,
          retrievedAt: now().toISOString(),
          attribution: info.attribution,
        }),
      );
    },
  };
}
