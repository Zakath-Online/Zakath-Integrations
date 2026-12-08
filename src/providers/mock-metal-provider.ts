import { validateMetalPrice } from '../validators/index.js';
import type {
  Clock,
  CurrencyCode,
  Metal,
  MetalPriceProvider,
  MetalPriceQuote,
  ProviderInfo,
  ProviderResult,
} from '../types/index.js';

export interface MockMetalProviderOptions {
  id?: string;
  /** Synthetic prices keyed by `${metal}:${currency}`, as raw provider payloads. */
  prices: Record<string, Record<string, unknown>>;
  /** Simulate an outage. */
  failWith?: Error;
  now?: Clock;
}

/**
 * In-memory provider for tests and local development. Its prices are synthetic and must
 * never be shown to users as market data.
 */
export function createMockMetalProvider(options: MockMetalProviderOptions): MetalPriceProvider {
  const info: ProviderInfo = {
    id: options.id ?? 'mock-metals',
    name: 'Mock metal prices (synthetic)',
    attribution: 'Synthetic test data. Not market data.',
  };
  const now = options.now ?? (() => new Date());
  return {
    info,
    getMetalPrice(metal: Metal, currency: CurrencyCode): Promise<ProviderResult<MetalPriceQuote>> {
      if (options.failWith) return Promise.reject(options.failWith);
      const raw = options.prices[`${metal}:${currency}`];
      if (!raw) {
        return Promise.resolve({
          ok: false,
          errors: [
            {
              code: 'not_supported',
              provider: info.id,
              message: `No ${metal} price in ${currency}.`,
            },
          ],
        });
      }
      return Promise.resolve(
        validateMetalPrice(raw, {
          provider: info.id,
          retrievedAt: now().toISOString(),
          attribution: info.attribution,
        }),
      );
    },
  };
}
