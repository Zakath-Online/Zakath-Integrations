# Data contracts

All types live in [`src/types/index.ts`](../src/types/index.ts).

## MetalPriceQuote

| Field          | Type                     | Notes                                                                              |
| -------------- | ------------------------ | ---------------------------------------------------------------------------------- |
| `metal`        | `'gold' \| 'silver'`     |                                                                                    |
| `pricePerGram` | decimal string           | Positive. Convert from troy ounces with `GRAMS_PER_TROY_OUNCE` (31.1034768, exact) |
| `currency`     | ISO 4217                 | Upper-cased by the normaliser                                                      |
| `purity`       | decimal string, optional | Fraction in (0, 1], e.g. `"0.999"`, if the provider states it                      |
| `asOf`         | ISO 8601 UTC             | When the price was valid according to the provider                                 |
| `source`       | `QuoteSource`            | `provider`, `retrievedAt`, optional `reference` and `attribution`                  |

## ExchangeRateQuote

`1 base = rate quote`. The rate is a positive decimal string, and base and quote must differ.

## Errors

Providers return `ProviderResult<T>` and never throw for data problems:

| Code               | Meaning                                              |
| ------------------ | ---------------------------------------------------- |
| `unavailable`      | Network or provider failure                          |
| `timeout`          | No response within `timeoutMs`                       |
| `invalid_response` | Payload failed validation, or is dated in the future |
| `stale`            | Older than `maxAgeMs`                                |
| `not_supported`    | Provider does not offer this metal, currency or pair |

## Compatibility with Zakath-Engine

`MetalPriceQuote` and `ExchangeRateQuote` are structurally assignable to the engine's `MetalPrice` and `ExchangeRate`. The extra fields (`purity`, `source.attribution`) are kept for display and auditing. Changing a contract is a breaking change and needs a coordinated PR in Zakath-Engine.
