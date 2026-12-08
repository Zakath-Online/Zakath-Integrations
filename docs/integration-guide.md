# Integration guide

## Consuming quotes

```ts
import { firstFreshQuote } from '@zakath-online/integrations';

const result = await firstFreshQuote(
  providers.map((p) => ({ provider: p.info.id, fetch: () => p.getMetalPrice('gold', 'LKR') })),
  { timeoutMs: 5000, maxAgeMs: 60 * 60 * 1000 },
);

if (!result.ok) {
  // Explain to the user why no price is available; never fall back to a hardcoded price.
  console.warn(result.errors);
}
```

Pass `result.value` into the engine's `metalPrices` (or `exchangeRates`) input. The engine runs its own freshness check against the assessment date, so stale data is rejected twice: once at fetch time and once at calculation time.

## Caching quotes

Wrap any provider to reuse fresh quotes and reduce calls to rate-limited services:

```ts
import { createMemoryStore, withMetalPriceCache } from '@zakath-online/integrations';

const cachedGold = withMetalPriceCache(goldProvider, {
  maxAgeMs: 15 * 60 * 1000, // never serve a cached quote older than this
  store: createMemoryStore(500), // optional; any QuoteCacheStore works
});
```

The cache follows these rules:

- **Freshness first.** A cached quote is served only while `checkStaleness` accepts it. Otherwise the provider is asked again.
- **Failures are not cached.** Neither are quotes that are already stale when they arrive.
- **One request per key.** Concurrent requests for the same metal and currency, or currency pair, share a single provider call.
- **Pluggable storage.** `createMemoryStore` suits a single process. Implement `QuoteCacheStore` to share a cache between instances.

Use `withExchangeRateCache` for exchange rate providers and `withSecurityPriceCache` for security price providers in the same way.

Security quotes are validated by `validateSecurityPrice` and are structurally compatible with `SecurityPrice` in Zakath-Engine, so they can be passed as `securityPrices`. The instrument is trimmed but its case is kept, because the engine matches instruments exactly. How shares are treated for Zakat is a separate methodology question.

## Implementing a provider

```ts
const provider: MetalPriceProvider = {
  info: { id: 'example', name: 'Example', attribution: 'Data © Example' },
  async getMetalPrice(metal, currency, signal) {
    const response = await fetch(url, { signal }); // honour the abort signal
    if (!response.ok)
      return {
        ok: false,
        errors: [{ code: 'unavailable', provider: 'example', message: `HTTP ${response.status}` }],
      };
    const raw: unknown = await response.json();
    return validateMetalPrice(mapToRaw(raw), {
      provider: 'example',
      retrievedAt: new Date().toISOString(),
      attribution: 'Data © Example',
    });
  },
};
```

Rules:

- Map the provider's payload into the raw shape, then **always** call the validator.
- Never log request URLs that contain credentials.
- Read credentials from environment variables in the calling application. Never read them inside this library.

## Outage behaviour

```mermaid
sequenceDiagram
  participant App
  participant Adapter as firstFreshQuote
  participant P1 as Provider 1
  participant P2 as Provider 2
  App->>Adapter: request
  Adapter->>P1: fetch (timeout)
  P1-->>Adapter: error / timeout / stale
  Adapter->>P2: fetch (timeout)
  P2-->>Adapter: valid quote
  Adapter-->>App: ok + quote
```

If every provider fails, the caller receives every error. The user interface should then say that current prices are unavailable. It must never invent a price.
