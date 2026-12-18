---
name: child-policy-quote-checker
description: Validates hotel child age cutoffs (check-in vs check-out age), extra-bed rules and room occupancy limits before quoting family stays. Use when quoting family hotel stays across suppliers, validating room bedding limits, or checking mid-stay child birthdays.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/child-policy-quote-checker"
  version: "0.2.0"
---

# Child policy quote checker

Validates hotel child age cutoffs (check-in vs check-out age), extra-bed rules and room occupancy limits before quoting family stays.

## When to use

- Quoting family hotel stays across multiple suppliers or bedbanks with differing child age thresholds.
- Validating whether a room's bedding and maximum occupancy legally permit the traveling party.

## When not to use

- Airline infant-on-lap vs child fare rules (use airline fare/baggage skills).
- General room deduplication without party composition (use `room-mapping`).

## Core Family-Quoting Guardrails

1. **Age Reference Date:** Most hotels evaluate child age at **check-in date**, while some tour operators/airlines evaluate age at **check-out / return date**. If a child crosses a cutoff birthday during the stay (e.g., turns 12 mid-stay) and the supplier's age-reference rule is not explicitly stated, **hold the quote** and flag `needs_supplier_confirmation`.
2. **Supplier Age Cutoff Drift:** Never assume "child" means under 12 everywhere — common hotel cutoffs vary (0–2 infant, 2–6 / 2–11 / 2–17 child; many European/Turkish resorts treat 12+ as adults).
3. **Occupancy & Bedding Cap:** Verify total headcount AND bed type:
   - An infant (0–2) in a baby cot may be exempt from base occupancy ONLY if explicitly allowed by the property.
   - Never fit 2 adults + 2 children into a max-3 room unless a confirmed extra bed / sofa bed or family room is specified.
   - Never advise omitting or under-declaring children to bypass a room's occupancy cap; when rejecting an over-occupied room, explicitly warn against booking with omitted child counts due to check-in refusal, forced upgrades, and walk-in surcharge risks.
4. **Cross-Supplier Comparison:** Before comparing two family quotes, verify both suppliers priced the exact same child ages (some APIs silently drop child ages or default them to 0).

## Output

Return a family-quote validation report containing:

1. **Quote Verdict** (`valid`, `over_occupancy_rejected`, or `needs_supplier_confirmation`).
2. **Party Classification Table** listing each child's age at check-in vs check-out, supplier age-band classification (`infant`, `child`, `adult`), and whether a cutoff birthday occurs mid-stay.
3. **Occupancy & Bedding Check** comparing total headcount against room max adults/children/cots and confirmed extra-bed availability (with explicit warning against under-declaring children if over capacity).
4. **Cross-Supplier Normalization Gaps & Next Checks** (e.g., missing supplier age-reference rules or unpriced extra-bed surcharges).
