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
4. **Express deadlines relative to check-in** (e.g. `offset_hours: -48`) exactly as written. Convert to absolute timestamps only when both the check-in date and the time zone are known. State which time zone you used and why.
5. **Express penalties in the unit the text uses** (percent, nights, fixed amount, full stay). Convert to money only when the inputs needed for that are provided, and show the arithmetic.
6. **Record ambiguities**: conflicting statements, missing time zone, missing deadline, undefined "night" value, unclear boundary inclusivity ("30+ days", "within 48 hours"). Set `requires_confirmation: true` if any ambiguity affects the money or the deadline.
7. **Set `refundability`** from the extracted terms. Use `unknown` when the terms conflict or are missing.

## Rules

- **Never invent a term.** If the text doesn't mention no-show, `no_show` is `null`. It is not "100%".
- **Never pick a winner between contradictory statements.** List both under `ambiguities`.
- **Time zones:** "6 PM" without a zone is ambiguous. Property-local time is a common convention, but you may only use it if the text or the context says so.
- **Money:** decimal strings (`"320.00"`) plus an ISO 4217 currency code. Never floats. Keep the currency's minor units (JPY has 0 decimals).
- **Boundaries:** if the text doesn't say whether a boundary day is included, record that as an ambiguity and state the interpretation you show.
- Keep `source_text` quotes verbatim, so a human can verify every field.

## Output

Return the JSON object described in [references/output-schema.md](references/output-schema.md), followed by a short plain-language summary for a traveller. The summary must match the JSON and must not add terms the JSON doesn't contain.
