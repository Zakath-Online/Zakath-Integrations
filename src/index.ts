/**
 * @zakath-online/integrations — provider-independent valuation data adapters.
 *
 * Status: development preview. Only mock (synthetic) providers exist.
 */
export * from './types/index.js';
export * from './normalizers/index.js';
export * from './validators/index.js';
export * from './adapters/index.js';
export * from './cache/index.js';
export { createMockMetalProvider } from './providers/mock-metal-provider.js';
export type { MockMetalProviderOptions } from './providers/mock-metal-provider.js';
export { createMockGoldProvider } from './providers/gold/index.js';
export { createMockSilverProvider } from './providers/silver/index.js';
export { createMockExchangeRateProvider } from './providers/currency/index.js';
export type { MockExchangeRateProviderOptions } from './providers/currency/index.js';
export { createMockSecurityPriceProvider } from './providers/financial-data/index.js';
export type {
  FinancialDataProvider,
  MockSecurityPriceProviderOptions,
  SecurityPriceQuote,
} from './providers/financial-data/index.js';
