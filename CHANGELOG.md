# Changelog

All notable changes to this project are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Publishing workflow: a published GitHub release whose tag matches `package.json` runs `pnpm check` and publishes the package to npm with provenance. The package is no longer marked private.
- Freshness-aware quote caching with `withMetalPriceCache` and `withExchangeRateCache`, a pluggable `QuoteCacheStore`, an LRU `createMemoryStore`, and de-duplication of concurrent requests.
- `validateSecurityPrice`, a synthetic `createMockSecurityPriceProvider` and `withSecurityPriceCache` for security prices compatible with `SecurityPrice` in Zakath-Engine.

## [0.1.0] - 2026-12-09

### Added

- `MetalPriceProvider` and `ExchangeRateProvider` contracts with validation and normalisation of untrusted payloads.
- Staleness checks and `firstFreshQuote` fallback with per-provider timeouts.
- Synthetic mock providers for gold, silver and exchange rates.
- CI, CodeQL, OpenSSF Scorecard, dependency review and Dependabot.

[Unreleased]: https://github.com/Zakath-Online/Zakath-Integrations/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/Zakath-Online/Zakath-Integrations/releases/tag/v0.1.0
