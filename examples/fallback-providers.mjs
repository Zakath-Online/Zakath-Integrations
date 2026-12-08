// Run with: pnpm example
// Demonstrates provider fallback using SYNTHETIC mock data. These are not market prices.
import { createMockGoldProvider, firstFreshQuote } from '../dist/index.js';

const now = () => new Date('2026-03-01T10:10:00Z');
const primary = createMockGoldProvider({
  prices: {},
  failWith: new Error('simulated outage'),
  now,
});
const backup = createMockGoldProvider({
  prices: {
    'gold:LKR': {
      metal: 'gold',
      pricePerGram: '5000',
      currency: 'LKR',
      asOf: '2026-03-01T10:00:00Z',
    },
  },
  now,
});

const result = await firstFreshQuote(
  [primary, backup].map((p, i) => ({
    provider: `${p.info.id}-${i}`,
    fetch: () => p.getMetalPrice('gold', 'LKR'),
  })),
  { timeoutMs: 1000, maxAgeMs: 60 * 60 * 1000, now },
);

console.log(JSON.stringify(result, null, 2));
