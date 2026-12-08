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
