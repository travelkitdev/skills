---
name: currency-conversion-handler
description: Converts and handles travel money correctly — decimal amounts, ISO 4217 codes and minor units, an explicit exchange rate with its source, timestamp and direction, a stated rounding mode, and allocation that sums exactly. Use when writing or reviewing code or data that converts prices, splits totals or displays amounts in another currency. Never uses a remembered exchange rate.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/currency-conversion-handler"
  version: "0.1.0"
---

# Currency conversion handler

Produce conversions that a finance team could audit: every converted amount carries the original amount, the rate, where the rate came from, when it was valid, its direction and how the result was rounded. Record each conversion in [the conversion record shape](references/conversion-record.md).

## When to use

- Converting prices or totals between currencies for display, comparison, storage or settlement.
- Splitting a total across travellers, rooms or line items.
- Reviewing code or data for float money, wrong minor units or unrecorded rates.

## When not to use

- No exchange rate is supplied. Ask for the rate, its source, its timestamp and its direction. Do not fetch one from memory or estimate "roughly".
- Tax, fee or commission rules are needed. They are not currency rules; get them from the supplier or the official source.

## Workflow

1. **Check the inputs.** You need: amount (decimal string), source currency, target currency, rate, rate source, rate timestamp, rate direction, and the rounding mode. List every missing item.
2. **Pin the direction.** Write the rate as an equation, `1 EUR = 162.37 JPY`. Pair notations such as `USD/GBP` or `GBPUSD` are read differently by different feeds. If the input does not make the direction unambiguous, flag it, and either stop or show the result for each reading, clearly labelled.
3. **Minor units.** Use the ISO 4217 minor unit of the target currency (for example JPY 0, EUR 2, KWD 3). ISO 4217 is maintained and published at <https://www.iso.org/iso-4217-currency-codes.html>; check your project's currency table against the current list rather than memory when a currency is unusual or has recently changed.
4. **Compute in decimal.** Multiply (or divide, for an inverse rate) with exact decimal arithmetic, keep full precision, and round **once**, at the end, to the target minor unit. Show the unrounded value.
5. **Rounding mode** (half-up, half-even, down, …) is a business decision. Use the one the caller gives. If none is given, say so, and show the result under each common mode when they differ.
6. **Line items vs totals.** Converting each line and summing can differ from converting the sum. Compute both when both are shown to a user, report the difference, and say which one the caller's rules make authoritative (or that they must decide).
7. **Allocation.** When splitting an amount, the parts must sum exactly to the total. Distribute the remainder in minor units and state the rule you used (for example "remaining cent to the first traveller"); if the caller has a rule, use theirs.
8. **Record** each conversion with the original amount and currency, converted amount, rate, direction, source, timestamp and rounding mode.

## Rules

- **Never floats** for money; decimal strings or integer minor units only.
- **Never a remembered or "current" market rate.** A rate without a source and timestamp is flagged; a rate older than the caller's freshness rule is flagged.
- **Never round intermediate values.** Round once per displayed amount.
- **Keep the original amount** next to the converted one; a converted price is an indication unless the payment is settled in that currency.

## Output

The conversion records (JSON), the arithmetic for each amount, and a list of open questions (missing timestamp, direction, rounding mode, authoritative total).
