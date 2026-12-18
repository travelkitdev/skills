---
name: hotel-offer-equivalence
description: Verifies whether two hotel offers are truly comparable across room type, board basis, occupancy, taxes, cancellation and member rates. Use when auditing hotel metasearch comparisons, rate-parity alerts, or supplier price undercuts.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/hotel-offer-equivalence"
  version: "0.2.0"
---

# Hotel offer equivalence

Verifies whether two hotel offers are truly comparable across room type, board basis, occupancy, taxes, cancellation and member rates.

## When to use

- Building hotel metasearch comparison tables or rate-parity monitors across OTAs and direct hotel websites.
- Deciding whether a price difference between two suppliers is a genuine undercut or simply different inclusions/policies.

## When not to use

- Deduplicating physical hotel properties across suppliers (use `hotel-mapping`).
- Mapping raw room names alone without pricing/board/cancellation terms (use `room-mapping`).

## Mandatory Equivalence Dimensions

Two hotel offers are **equivalent** ONLY when all 7 dimensions match (or differences are explicitly reconciled):

| Dimension                     | Rule                                                                              | Example Disqualifier                                 |
| ----------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------- |
| **1. Canonical Room**         | Same room category, bed configuration and view class                              | Standard City View vs Deluxe Sea View                |
| **2. Board Basis**            | Identical meal plan (`RO`, `BB`, `HB`, `FB`, `AI`, `UAI`)                         | Room Only (`RO`) vs Bed & Breakfast (`BB`)           |
| **3. Occupancy & Child Ages** | Identical adult count, child count and exact child ages                           | 2 adults vs 2 adults + 1 child (age 8)               |
| **4. Cancellation Policy**    | Refundable vs non-refundable and aligned free-cancellation cutoff                 | Non-refundable vs free cancellation up to 48h prior  |
| **5. Tax & Mandatory Fees**   | Same basis (all-in total including city/resort fees vs pre-tax net)               | Pre-tax USD rate vs VAT+city-tax inclusive rate      |
| **6. Rate Channel / Fencing** | Public rate vs closed-user-group (member/loyalty/mobile/corporate)                | Public OTA rate vs Genius/Member-only logged-in rate |
| **7. Currency & Timestamp**   | Same currency (or explicitly converted with timestamped FX) and same quote window | Stale cached quote vs live checkout quote            |

## Decision Rule

- If **any** of dimensions 1–6 contradicts → return `not_equivalent` and **suppress** any rate-parity alert or price ranking undercut claim.
- If a mandatory dimension (e.g., tax inclusivity or board code) is missing on either offer → return `insufficient_data` and list the missing fields.
- Only when all 7 align → return `equivalent` and compute exact price delta and percentage spread.

## Reference Fixture

See [`fixtures/sample-case.json`](./fixtures/sample-case.json) for a representative two-offer comparison fixture.

## Output

Return an equivalence verdict report containing:

1. **Verdict** (`equivalent`, `not_equivalent`, or `insufficient_data`) and whether rate-parity alerts should be emitted or suppressed.
2. **7-Dimension Comparison Matrix** (Room, Board Basis, Occupancy/Child Ages, Cancellation Policy, Taxes/Mandatory Fees, Rate Fencing/Channel, Currency/Timestamp) highlighting exact matches, disqualifying mismatches, and missing fields.
3. **Price Delta & Spread** (computed only when all dimensions align, showing currency and exact arithmetic).
4. **Next Checks** to resolve missing or fenced attributes before re-comparing.
