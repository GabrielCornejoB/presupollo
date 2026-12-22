# 022 — Currency decimals

- **Status:** decided
- **Date:** 2026-12-22
- **Issue:** #28
- **Related requirements:** NFR-6, TX-2, TX-5, FX-1, CC-7

## Context
Money is an integer in the currency's minor units (NFR-6), so every currency needs a fixed number of decimals: the power of ten between its main unit and its minor unit. ISO 4217 gives COP 2 decimals (centavos), but Colombian banks and prices show whole pesos, so the E1 epic first planned to store COP without decimals. USD has 2 decimals either way.

The number of decimals is fixed once amounts are stored: changing it later means rescaling every stored amount in that currency.

## Options
1. **App-defined, COP with 0 decimals** — `120000` is COP 120,000, which matches what I see in my bank. But it differs from ISO 4217 and `Intl.NumberFormat`, so every formatter must override them. Any centavos from a conversion would be lost, e.g. USD 10.37 at a TRM of 3,912.47 is COP 40,572.31, stored as COP 40,572.
2. **ISO 4217 decimals, COP with 2** — `12000000` is COP 120,000. It matches the standard and `Intl.NumberFormat`, and the COP value of a USD charge keeps its centavos. Every COP amount is 100 times larger, and the app must still choose how to show COP.

## Decision
Option 2. Each currency uses its ISO 4217 decimals:

| Currency | Decimals | Example | `amountMinor` |
|---|---|---|---|
| COP | 2 | COP 120,000 | `12000000` |
| USD | 2 | USD 10.00 | `1000` |

- Exchange rates have decimals, so converting USD to COP gives centavos. Keeping them makes estimates and settled values exact to the centavo (TX-5, CC-7), and the rounding in CC-7 is to the nearest centavo.
- How COP amounts are entered and shown is a UI and API choice, separate from storage. E1 enters and shows whole pesos, as in the mockups (#27), so E1's COP amounts are multiples of 100.
- A new currency gets its ISO 4217 decimals. The list of accepted currencies is kept in the backend domain; E1 accepts only COP, and USD arrives in E6 (FX-1).

## Consequences
- Amounts can be formatted with `Intl.NumberFormat` and the currency code. Showing COP without decimals is a formatting option (`maximumFractionDigits: 0`), not a different scale.
- Every COP amount in the API and the database is 100 times its peso value, which can be misread when looking at raw data. The API conventions and the examples in the contract show it.
- Integers stay exact: JavaScript's safe integer limit (2^53 − 1) is about COP 90 trillion, far beyond any amount here.
- Totals that mix estimated and settled values may include centavos, so the UI must decide how to round them when it shows whole pesos.
