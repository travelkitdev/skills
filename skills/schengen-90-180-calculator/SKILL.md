---
name: schengen-90-180-calculator
description: Deterministically calculates Schengen 90/180-day rolling window stay allowances, overstay risks and earliest legal re-entry dates. Use when auditing multi-trip Schengen short-stay compliance, checking remaining days, or computing earliest legal re-entry dates.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/schengen-90-180-calculator"
  version: "0.2.0"
---

# Schengen 90/180 day counter

Deterministically calculates Schengen 90/180-day rolling window stay allowances, overstay risks and earliest legal re-entry dates.

## When to use

- Auditing multi-trip short-stay Schengen compliance (90 days within any rolling 180-day period).
- Planning back-to-back European trips for visa-free travelers, digital nomads, or Type-C multiple-entry visa holders.

## When not to use

- Determining whether a traveler needs a visa in the first place (use `visa-document-checklist` + official embassy/Timatic sources).
- Long-stay national Type-D visas or EU residence permits (national days are excluded from the 90/180 calculation).

## Schengen 90/180 Rolling Window Rules (Regulation (EU) 2016/399 — Schengen Borders Code)

1. **Inclusive Entry & Exit Counting:** Both the **day of entry** and the **day of exit** count as full days inside the Schengen Area. A trip from `D1` to `D2` uses `(D2 - D1) + 1` days.
2. **Backward 180-Day Rolling Window:** On **every single day `T`** of a planned stay, look backward over the 180-day window `[T - 179 days, T]` (inclusive). Total days present in Schengen inside that window MUST be `<= 90`.
3. **Never Use Fixed Calendar Half-Years:** Do NOT reset the counter on Jan 1 or every 6 months — days drop off one by one exactly 180 days after they occurred.
4. **Scope & Caveats:**
   - Applies to the combined **Schengen Area** (not per country; remember Ireland, Cyprus, UK are outside Schengen while Bulgaria and Romania are Schengen members).
   - Automated border tracking under the EU Entry/Exit System (EES) replaces manual passport stamping for third-country nationals; confirm official stay balances against EES/border authority records.
   - If any entry or exit date is missing/unclear, refuse to certify compliance and request exact entry/exit dates.
   - Always include a disclaimer to verify with the official European Commission Short-Stay Calculator and border authorities.

## Output

Return a deterministic Schengen 90/180 audit containing:

1. **Compliance Verdict** (`compliant`, `overstay_risk`, or `incomplete_dates_refused`).
2. **Trip Day Count Table** showing each entry date, exit date, inclusive day count `(D2 - D1) + 1`, and Schengen scope confirmation.
3. **Rolling 180-Day Window Calculation** showing the peak day count inside `[T - 179, T]`, remaining legal stay days on the target date, and (if over the 90-day limit) the exact first date of overstay plus the earliest legal re-entry date.
4. **Verification Disclaimer** noting EES/border-authority records and recommending confirmation with the official European Commission Short-Stay Calculator.
