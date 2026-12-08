# Providers

## Current providers

| Id                | Data                  | Type           | Attribution                             |
| ----------------- | --------------------- | -------------- | --------------------------------------- |
| `mock-gold`       | Gold price per gram   | Synthetic mock | "Synthetic test data. Not market data." |
| `mock-silver`     | Silver price per gram | Synthetic mock | Same                                    |
| `mock-fx`         | Exchange rates        | Synthetic mock | Same                                    |
| `mock-securities` | Security unit prices  | Synthetic mock | Same                                    |

**No real provider has been selected.** Mock data must never be shown to users as market prices.

## Evaluation checklist for a real provider

Copy this into the provider proposal issue.

- [ ] **Licence and terms:** may the data be used in a free, public, open-source service? Is redistribution or display allowed?
- [ ] **Attribution:** the exact wording and placement required.
- [ ] **Cost:** free tier limits. Anything paid needs explicit approval from the organisation owners.
- [ ] **Coverage:** LKR plus other target currencies, and gold and silver (purity stated).
- [ ] **Timestamps:** does each value carry an as-of time and timezone?
- [ ] **Update frequency and historical data:** needed to reproduce past calculations.
- [ ] **Reliability:** documented uptime, rate limits and error format.
- [ ] **Privacy:** no user data is sent to the provider.
- [ ] **Authentication:** how credentials are supplied (environment variables only).

## Data source attribution

Every quote carries `source.attribution`. Presentation layers such as Zakath-Web must display it wherever a provider's data is shown, and must show the `asOf` time next to the value.

## Open research questions

- Which reference purity a methodology requires for gold and silver nisab. That is a scholarly question, tracked in Zakath-Methodologies.
- Whether to use spot, retail or local-market prices for Sri Lanka. This needs both scholarly and product input.
