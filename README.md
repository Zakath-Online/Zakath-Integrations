# zakath-integrations

Provider-independent adapters for the valuation data Zakat calculations depend on: gold and silver prices, exchange rates and, later, securities prices. It is part of [Zakath Online](https://github.com/Zakath-Online).

> **Status: development preview (v0.1.0).** The contracts, validation, staleness and outage handling are implemented and tested. **No external data provider has been selected**, and only synthetic mock providers exist. Nothing in this repository fetches real market data.

## Purpose

[zakath-engine](https://github.com/Zakath-Online/zakath-engine) needs timestamped, attributable prices, but it must not depend on any particular vendor. This repository defines the provider interfaces. Every external response passes through validation and normalisation. The result is quotes that are structurally compatible with the engine's `ExchangeRate` and `MetalPrice` inputs.

## Features

| Capability                                                                                             | Status                                                     |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| `MetalPriceProvider` and `ExchangeRateProvider` interfaces                                             | Implemented                                                |
| Validation and normalisation of untrusted payloads (decimal strings, ISO currencies, UTC timestamps)   | Implemented                                                |
| Staleness checks with an injected clock                                                                | Implemented                                                |
| `firstFreshQuote`: ordered fallback across providers, with per-provider timeouts and aggregated errors | Implemented                                                |
| Synthetic mock providers for gold, silver and exchange rates                                           | Implemented                                                |
| Troy ounce to gram constant (exact definition)                                                         | Implemented                                                |
| `FinancialDataProvider` interface for securities                                                       | Planned (interface only)                                   |
| Real gold, silver and currency providers                                                               | Under research. See [docs/providers.md](docs/providers.md) |
| Caching layer                                                                                          | Planned                                                    |

## Technology stack

TypeScript 6 (strict), Node.js ≥ 22.12, pnpm, Vitest, ESLint, Prettier. There are no runtime dependencies.

## Repository structure

```text
src/
  providers/
    gold/ silver/ currency/   mock providers (real ones once selected)
    financial-data/           planned securities interface
    mock-metal-provider.ts
  adapters/       firstFreshQuote: fallback, timeout, staleness
  normalizers/    decimal, currency and timestamp normalisation
  validators/     payload validation, staleness checks
  types/          data contracts
tests/
examples/
docs/             providers, data contracts, integration guide
```

## Prerequisites

Node.js 22.12+ and pnpm 12.

## Local setup

```powershell
gh repo clone Zakath-Online/zakath-integrations
cd zakath-integrations
pnpm install
Copy-Item .env.example .env   # optional; mocks need no configuration
```

## Development commands

| Command                                              | Purpose                                   |
| ---------------------------------------------------- | ----------------------------------------- |
| `pnpm build`                                         | Compile to `dist/`                        |
| `pnpm typecheck` / `pnpm lint` / `pnpm format:check` | Static checks                             |
| `pnpm test`                                          | Vitest                                    |
| `pnpm example`                                       | Run the fallback demo with synthetic data |
| `pnpm check`                                         | Everything CI runs                        |

## Testing

Tests use mock providers with an injected clock, so they are deterministic and never touch the network. Any real provider must be added together with recorded-fixture tests. Tests must never call a live API.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Proposing a real provider starts with the evaluation checklist in [docs/providers.md](docs/providers.md). Do not open a PR that adds a paid service or a credential.

## Licence

[Apache License 2.0](LICENSE). See [NOTICE](NOTICE). Data obtained from third-party providers is subject to those providers' own terms. This licence does not cover it.

## Security

Report vulnerabilities privately; see [SECURITY.md](SECURITY.md). Never commit API keys. Use `.env` (git-ignored) and the variables documented in `.env.example`.

## Related repositories

[zakath-engine](https://github.com/Zakath-Online/zakath-engine) · [zakath-web](https://github.com/Zakath-Online/zakath-web) · [zakath-methodologies](https://github.com/Zakath-Online/zakath-methodologies) · [zakath-docs](https://github.com/Zakath-Online/zakath-docs) · [.github](https://github.com/Zakath-Online/.github)
