import type {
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
 * Interface only. No provider is selected or implemented. How share holdings are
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
