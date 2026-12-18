---
name: hotel-price-accuracy-triage
description: Diagnoses metasearch hotel price mismatches across search feed, landing page and checkout by separating taxes, resort fees, FX and cache drift. Use when triaging Google Hotel Center Price Accuracy penalties, trivago/Kayak discrepancies, or search-to-checkout price jumps.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/hotel-price-accuracy-triage"
  version: "0.2.0"
---

# Hotel price accuracy triage

Diagnoses metasearch hotel price mismatches across search feed, landing page and checkout by separating taxes, resort fees, FX and cache drift.

## When to use

- Investigating Google Hotel Center Price Accuracy penalties or trivago FastConnect / Kayak price mismatch reports.
- Auditing search-to-checkout price consistency in hotel metasearch and OTA funnels.

## When not to use

- Comparing two different competitors' room offers (use `hotel-offer-equivalence`).

## Price Accuracy Triage Framework

Always compare **search price**, **landing-page price**, and **final checkout price** at the **same timestamp, same currency, and same point-of-sale (POS)**.

1. **Mandatory Fee / Tax Omission (`mandatory_fee_omission`):** Checkout adds mandatory city tax, resort fee, cleaning fee, or VAT that was absent from the feed's `all_inclusive` or tax fields. _Always separate mandatory fees from FX variance._
2. **FX Conversion Drift (`fx_drift`):** Feed converted currency using a stale/different FX table than checkout (check timestamp & spread; flag if base-currency amounts match identically).
3. **Cache TTL / Stale ARI (`stale_cache`):** Live checkout repriced higher because the cached metasearch quote expired or missed a rate push / stop-sell.
4. **POS / Geo / Device Fencing (`pos_geo_mismatch`):** Landing page serves a different rate for the crawler's IP/country or mobile/desktop user-agent than the feed POS.
5. **Pre-condition Check:** Before computing delta, verify the landing page actually landed on the **same room, board basis and cancellation policy** (if not, classify as `offer_mismatch` / broken deep link!).

## Reference Fixture

See [`fixtures/sample-case.json`](./fixtures/sample-case.json) for a representative search-feed vs landing-page vs checkout discrepancy payload.

## Output

Return a price-accuracy triage report containing:

1. **Primary Root-Cause Classification** (`mandatory_fee_omission`, `fx_drift`, `stale_cache`, `pos_geo_mismatch`, `offer_mismatch`, or multi-factor breakdown).
2. **Funnel Comparison Table** comparing Search Feed vs Landing Page vs Checkout at matched timestamp, currency, and POS, isolating base rate, taxes, resort/city fees, and total payable.
3. **Exact Variance Attribution** (showing exact fee/tax amount vs FX spread in currency units and percentage).
4. **Concrete Remediation Steps** (feed tax-flag fix, deep-link parameter fix, cache TTL adjustment, or POS header alignment).
