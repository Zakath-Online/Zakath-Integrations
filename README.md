<div align="center">

<a href="https://docs.zakath.online/integrations"><img src=".github/assets/banner.png" alt="Zakath-Integrations, trusted price data" width="100%"></a>

<h1>Zakath-Integrations</h1>

<p><strong>Provider-independent adapters for the gold, silver and currency data behind every Zakat calculation.</strong></p>

<p>
  <a href="https://github.com/Zakath-Online/Zakath-Integrations/actions/workflows/ci.yml"><img src="https://github.com/Zakath-Online/Zakath-Integrations/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="https://github.com/Zakath-Online/Zakath-Integrations/actions/workflows/codeql.yml"><img src="https://github.com/Zakath-Online/Zakath-Integrations/actions/workflows/codeql.yml/badge.svg" alt="CodeQL"></a>
  <a href="https://scorecard.dev/viewer/?uri=github.com/Zakath-Online/Zakath-Integrations"><img src="https://api.scorecard.dev/projects/github.com/Zakath-Online/Zakath-Integrations/badge" alt="OpenSSF Scorecard"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-Apache--2.0-0f5132" alt="Licence: Apache-2.0"></a>
  <img src="https://img.shields.io/badge/version-0.1.0-0b3d2e" alt="Version 0.1.0">
  <img src="https://img.shields.io/badge/runtime%20deps-0-0b3d2e" alt="Zero runtime dependencies">
  <img src="https://img.shields.io/badge/providers-mock%20only-c9a227" alt="Providers: mock only">
</p>

<p>
  <a href="https://docs.zakath.online/integrations"><strong>Documentation</strong></a> ·
  <a href="docs/integration-guide.md">Integration guide</a> ·
  <a href="docs/data-contracts.md">Data contracts</a> ·
  <a href="docs/providers.md">Provider evaluation</a> ·
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="https://github.com/Zakath-Online/.github/discussions">Discussions</a>
</p>

</div>

---

> [!IMPORTANT]
> **Development preview (v0.1.0).** The contracts, validation, staleness and outage handling are implemented and tested. **No external data provider has been selected**, and only synthetic mock providers exist. Nothing in this repository fetches real market data.

## Purpose

[Zakath-Engine](https://github.com/Zakath-Online/Zakath-Engine) needs timestamped, attributable prices, but it must not depend on any particular vendor. This repository defines the provider interfaces. Every external response passes through validation and normalisation. The result is quotes that are structurally compatible with the engine's `ExchangeRate` and `MetalPrice` inputs.

## Features

| Capability                                                                                             | Status                                                     |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| `MetalPriceProvider` and `ExchangeRateProvider` interfaces                                             | Implemented                                                |
| Validation and normalisation of untrusted payloads (decimal strings, ISO currencies, UTC timestamps)   | Implemented                                                |
| Staleness checks with an injected clock                                                                | Implemented                                                |
| `firstFreshQuote`: ordered fallback across providers, with per-provider timeouts and aggregated errors | Implemented                                                |
| Synthetic mock providers for gold, silver, exchange rates and security prices                          | Implemented                                                |
| Troy ounce to gram constant (exact definition)                                                         | Implemented                                                |
| `FinancialDataProvider` contract and `validateSecurityPrice` for securities                            | Implemented (mock only)                                    |
| Real gold, silver and currency providers                                                               | Under research. See [docs/providers.md](docs/providers.md) |
| Freshness-aware caching (`withMetalPriceCache`, `withExchangeRateCache`, `withSecurityPriceCache`)     | Implemented                                                |

## Technology stack

TypeScript 6 (strict), Node.js ≥ 22.12, pnpm, Vitest, ESLint, Prettier. There are no runtime dependencies.

## Repository structure

```text
src/
  providers/
    gold/ silver/ currency/   mock providers (real ones once selected)
    financial-data/           securities contract and mock provider
    mock-metal-provider.ts
  adapters/       firstFreshQuote: fallback, timeout, staleness
  cache/          freshness-aware quote cache and pluggable stores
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
git clone https://github.com/Zakath-Online/Zakath-Integrations.git
cd Zakath-Integrations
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

## The Zakath Online ecosystem

| Repository                                                                    | Role                                                                        |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| [Zakath-Engine](https://github.com/Zakath-Online/Zakath-Engine)               | Deterministic calculation engine that consumes these quotes                 |
| [Zakath-Methodologies](https://github.com/Zakath-Online/Zakath-Methodologies) | Scholarly basis and methodology specifications                              |
| [Zakath-Web](https://github.com/Zakath-Online/Zakath-Web)                     | Website and calculator at [zakath.online](https://zakath.online)            |
| **Zakath-Integrations**                                                       | These price and exchange-rate adapters                                      |
| [Zakath-Docs](https://github.com/Zakath-Online/Zakath-Docs)                   | Ecosystem documentation at [docs.zakath.online](https://docs.zakath.online) |
| [.github](https://github.com/Zakath-Online/.github)                           | Organisation policies and templates                                         |

<div align="center"><sub>Built in the open by Zakath Online contributors.</sub></div>
