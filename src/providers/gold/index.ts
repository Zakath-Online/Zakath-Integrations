import { createMockMetalProvider, type MockMetalProviderOptions } from '../mock-metal-provider.js';
import type { MetalPriceProvider } from '../../types/index.js';

/**
 * Gold price providers.
 *
 * No external gold price provider has been selected. Candidate evaluation criteria
 * (licensing, attribution, coverage of LKR and other currencies, update frequency,
 * purity reference) are tracked in docs/providers.md.
 */
export function createMockGoldProvider(
  options: Omit<MockMetalProviderOptions, 'id'>,
): MetalPriceProvider {
  return createMockMetalProvider({ ...options, id: 'mock-gold' });
}
