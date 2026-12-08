import { createMockMetalProvider, type MockMetalProviderOptions } from '../mock-metal-provider.js';
import type { MetalPriceProvider } from '../../types/index.js';

/**
 * Silver price providers. No external provider has been selected; see docs/providers.md.
 */
export function createMockSilverProvider(
  options: Omit<MockMetalProviderOptions, 'id'>,
): MetalPriceProvider {
  return createMockMetalProvider({ ...options, id: 'mock-silver' });
}
