# Contributing to zakath-integrations

Please read the [organisation contribution guide](https://github.com/Zakath-Online/.github/blob/main/CONTRIBUTING.md) and the [Code of Conduct](https://github.com/Zakath-Online/.github/blob/main/CODE_OF_CONDUCT.md) first.

## Proposing a data provider

1. Open a **Feature request** issue titled `Provider proposal: <name>`, and complete the evaluation checklist in [docs/providers.md](docs/providers.md): licence, attribution, cost, coverage, update frequency and reliability.
2. A maintainer must approve the proposal before you write any code. Paid services need explicit approval from the organisation owners.
3. Implement the provider behind the existing interface. It must validate every response with `validateMetalPrice` or `validateExchangeRate`, and must never throw on bad data.
4. Add tests with recorded fixtures. Tests must not call the live API.
5. Document required environment variables in `.env.example` with empty values, and add the provider to docs/providers.md.

## Engineering rules

- Prices are decimal strings. Never return a JS number for a price or rate.
- Every quote carries `asOf`, `source.provider`, `source.retrievedAt` and any required `attribution`.
- Inject clocks (`now`) instead of calling `Date.now()` in logic you need to test.
- No credentials in code, tests, fixtures or logs.
- Run `pnpm check` before opening a PR.

Branch names and commit conventions follow the organisation guide (`feature/…`, `fix/…`, Conventional Commits).
