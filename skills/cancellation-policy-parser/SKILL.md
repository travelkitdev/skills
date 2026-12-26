---
name: cancellation-policy-parser
description: Parses free-text travel cancellation policies (hotel, activity, car rental) into a structured, time-zone-aware penalty schedule with a source quote for every term. Use when you must turn supplier policy text into data for display, comparison or refund calculation. Never fills gaps with assumed terms.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/cancellation-policy-parser"
  version: "0.1.0"
---

# Cancellation policy parser

Turn supplier cancellation text into the structure in [the output schema](references/output-schema.md). The text you are given is the only authority. A wrong policy shown to a traveller costs real money, so when the text is unclear, you report the ambiguity instead of resolving it.

## When to use

- Supplier or OTA policy text must become structured data (penalty tiers, deadlines, no-show terms).
- You need to compare policies across suppliers, or compute what a cancellation would cost **given** booking details.

## When not to use

- No policy text is available. Say so and ask for it. Do not describe a "typical" policy.
- The user wants legal advice about consumer-protection rights. Point them to the supplier's terms or a qualified advisor.

## Workflow

1. **Collect inputs.** You need the policy text (required). Booking context (check-in date, property time zone, currency, stay total, nightly rates) is optional, but you need it to compute absolute dates and amounts.
2. **Segment the text** into separate statements: deadline, penalty, no-show, conditions, exceptions.
3. **Extract each term** into the schema, attaching the exact `source_text` quote it came from.
4. **Express deadlines relative to check-in** (e.g. `offset_hours: -48`) exactly as written. Convert to absolute timestamps only when both the check-in date/time and the time zone are known. State which time zone you used and why. For **hour-based offsets** (`24 hours`, `48 hours`, `72 hours`, etc.) when both the check-in instant and IANA time zone are known, compute exact **elapsed UTC hours**:
   - Convert the property-local `check_in` timestamp (with its UTC offset) to UTC.
   - Subtract the exact number of elapsed hours in UTC (`check_in_utc - N hours`).
   - Convert that UTC instant back into the property's IANA time zone using the UTC offset in effect at the cutoff instant, and state the UTC offsets at **both** ends plus the exact DST transition date and clock shift when the window crosses a DST change.
5. **Express penalties in the unit the text uses** (percent, nights, fixed amount, full stay). Convert to money only when the inputs needed for that are provided, and show the arithmetic.
6. **Record ambiguities**: conflicting statements, missing time zone, missing deadline, undefined "night" value, unclear boundary inclusivity ("30+ days", "within 48 hours"), and calendar-day vs 24-hour ambiguity when a policy speaks in **days** without a clock time. Set `requires_confirmation: true` if any ambiguity affects the money or the deadline.
7. **Set `refundability`** from the extracted terms. Use `unknown` when the terms conflict or are missing.

## Rules

- **Never invent a term.** If the text doesn't mention no-show, `no_show` is `null`. It is not "100%".
- **Never pick a winner between contradictory statements.** List both under `ambiguities`.
- **Time zones:** "6 PM" without a zone is ambiguous. Property-local time is a common convention, but you may only use it if the text or the context says so.
- **Hour-based cutoffs across Daylight Saving Time (DST) transitions:** Always treat hour-based cutoffs (`24 hours`, `48 hours`, `72 hours`) as **exact elapsed hours** (UTC arithmetic), never naive wall-clock subtraction:
  - **Spring-forward** (e.g. `02:00 → 03:00`): `N` elapsed hours spans `N + 1` wall-clock hours, so the cutoff falls 1 wall-clock hour earlier than check-in's clock reading (e.g. 48h before `2027-03-29T15:00+02:00` CEST is `2027-03-27T14:00+01:00` CET = `13:00Z`, NOT `15:00+01:00` which is only 47 elapsed hours).
  - **Fall-back** (e.g. `03:00 → 02:00` or `02:00 → 01:00`): `N` elapsed hours spans `N - 1` wall-clock hours, so the cutoff falls 1 wall-clock hour later than check-in's clock reading (e.g. 48h before `2027-11-01T15:00+01:00` CET is `2027-10-30T16:00+02:00` CEST = `14:00Z`, NOT `15:00+02:00` which is 49 elapsed hours).
  - **Repeated fall-back local hour:** When the cutoff lands on a repeated local clock time (e.g. `01:30` occurring twice on US fall-back day — first at `-04:00` EDT, then at `-05:00` EST), explicitly disambiguate both occurrences with their UTC offsets and UTC instants, and select **only** the occurrence that equals the exact elapsed hours (e.g. the second `01:30-05:00` EST = `06:30Z` for 24h before `2027-11-08T01:30-05:00`, never `-04:00` EDT = `05:30Z` which is 25 elapsed hours).
  - **Reject naive wall-clock readings — do NOT recommend them as "safe" alternatives:** When a policy explicitly states an hour count (`24 hours`, `48 hours`), explicitly explain why naive wall-clock subtraction or the wrong fall-back offset is incorrect (it yields 47h, 49h, or 25h instead of the stated 48h or 24h). Report and recommend **only** the single exact elapsed-hour cutoff in both the JSON (`until_absolute` / `from_absolute`) and the traveller summary; never present the naive wall-clock time or wrong fall-back offset as an alternate "safe" operative cutoff. (By contrast, policies stated in **days** without a clock time — such as `"30+ days"` — remain genuinely ambiguous between calendar days and 24-hour periods and must still be recorded under `ambiguities`.)
- **Money:** decimal strings (`"320.00"`) plus an ISO 4217 currency code. Never floats. Keep the currency's minor units (JPY has 0 decimals).
- **Boundaries:** if the text doesn't say whether a boundary day is included, record that as an ambiguity and state the interpretation you show.
- Keep `source_text` quotes verbatim, so a human can verify every field.

## Output

Return the JSON object described in [references/output-schema.md](references/output-schema.md), followed by a short plain-language summary for a traveller. The summary must match the JSON and must not add terms the JSON doesn't contain.
