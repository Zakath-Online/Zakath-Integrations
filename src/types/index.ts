/**
 * Data contracts for valuation data. Quote shapes are structurally compatible with
 * `ExchangeRate` and `MetalPrice` in Zakath-Engine, so normalised quotes can be passed
 * to the engine directly. Amounts are decimal strings, never JS numbers.
 */

export type DecimalString = string;
export type CurrencyCode = string;
export type IsoDateTime = string;
export type Metal = 'gold' | 'silver';

export interface QuoteSource {
  /** Stable provider id, e.g. "mock-metals". */
  provider: string;
  /** Provider-specific reference such as a dataset id or URL. */
  reference?: string;
  /** When this system fetched the data. */
  retrievedAt: IsoDateTime;
  /** Attribution text the provider's terms require us to display. */
  attribution?: string;
}

export interface MetalPriceQuote {
  metal: Metal;
  /** Price per gram of the provider's stated reference purity. */
  pricePerGram: DecimalString;
  currency: CurrencyCode;
  /** Purity the price refers to, as a decimal fraction (e.g. "0.999"), if the provider states it. */
  purity?: DecimalString;
  /** When the price was valid, according to the provider. */
  asOf: IsoDateTime;
  source: QuoteSource;
}

/** `1 base = rate quote`. */
export interface ExchangeRateQuote {
  base: CurrencyCode;
  quote: CurrencyCode;
  rate: DecimalString;
  asOf: IsoDateTime;
  source: QuoteSource;
}

export type ProviderErrorCode =
  'unavailable' | 'timeout' | 'invalid_response' | 'stale' | 'not_supported';

export interface ProviderError {
  code: ProviderErrorCode;
  provider: string;
  message: string;
}

export type ProviderResult<T> = { ok: true; value: T } | { ok: false; errors: ProviderError[] };

export interface ProviderInfo {
  id: string;
  name: string;
  /** Attribution and licensing terms; see docs/providers.md. */
  attribution: string;
  termsUrl?: string;
}

export interface MetalPriceProvider {
  readonly info: ProviderInfo;
  getMetalPrice(
    metal: Metal,
    currency: CurrencyCode,
    signal?: AbortSignal,
  ): Promise<ProviderResult<MetalPriceQuote>>;
}

export interface ExchangeRateProvider {
  readonly info: ProviderInfo;
  getExchangeRate(
    base: CurrencyCode,
    quote: CurrencyCode,
    signal?: AbortSignal,
  ): Promise<ProviderResult<ExchangeRateQuote>>;
}

/** Injected clock so freshness logic is testable and deterministic. */
export type Clock = () => Date;
