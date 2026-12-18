---
name: rate-normalizer
description: Normalizes hotel rates from different supplier payloads into one comparable shape — currency, nightly vs total, taxes and fees included/excluded/payable at the property, occupancy and board. Use when comparing or storing rates from several suppliers. Never invents taxes, exchange rates or missing prices.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/rate-normalizer"
  version: "0.1.0"
---

# Rate normalizer

Map each supplier rate onto [the normalized rate shape](references/normalized-rate.md) so rates become comparable without hiding what each supplier left out. Suppliers disagree on whether prices are per night or per stay, before or after tax, and what the guest pays at the hotel. The normalizer makes those differences explicit; it does not paper over them.

## When to use

- You have raw rate payloads from one or more suppliers and need a common structure.
- You need an honest "total cost of stay" that separates what is paid at booking from what is paid at the property.

## When not to use

- Live prices or availability are needed. This skill only transforms the payloads it is given.
- Currency conversion is requested without an exchange rate **and** its timestamp. Ask for them instead.

## Workflow

1. **Identify the pricing basis.** Per night, per stay or per person; and whether the amounts include tax. Cite the field that tells you. If no field says, the basis is `unknown`.
2. **Compute totals with decimal arithmetic.** Sum per-night amounts exactly, keep the currency's minor units, and show the arithmetic.
3. **Classify every tax and fee:**
   - included in the price
   - added at booking
   - payable at the property
   - unknown
4. **Expand per-person and per-night fees** using the given occupancy and nights, and show the multiplication. If the occupancy needed to do that is missing, the fee is `unknown`. Do not guess it.
5. **Build the output**, keeping `total_due_at_booking` and `payable_at_property` separate. Set `total_stay_cost_known` to `false` if any component is unknown.
6. **Record warnings** for every assumption you refused to make.

## Rules

- **Money:** decimal strings plus ISO 4217 codes. Never floats; never round intermediate values.
- **No tax rates from memory.** Tax rules vary by city, date and stay length. If the payload doesn't give a tax, its status is `unknown`.
- **No FX conversion** unless the user supplies the exchange rate and its timestamp. Even then, keep the original amount next to the converted one.
- **Keep provenance:** `supplier`, `supplier_rate_id`, `price_retrieved_at` and the raw field paths you used.
- **Refundability** is carried through from the payload (`true`/`false`/`null`). Parsing the policy text is the job of the `cancellation-policy-parser` skill.

## Output

A JSON array of normalized rates, then a short comparison note that states every warning that affects comparability.
