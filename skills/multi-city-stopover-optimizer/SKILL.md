---
name: multi-city-stopover-optimizer
description: Compares multi-city, open-jaw, airline stopover programs and positioning flights by true door-to-door cost and self-transfer risk. Use when evaluating open-jaw vs round-trip tickets, separate-ticket positioning flights, or airline stopover programs from supplied quotes.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/multi-city-stopover-optimizer"
  version: "0.2.0"
---

# Multi-city, open-jaw & stopover optimizer

Compares multi-city, open-jaw, airline stopover programs and positioning flights by true door-to-door cost and self-transfer risk.

## When to use

- Evaluating open-jaw itineraries (fly into City A, return from City B) vs round-trip backtracking.
- Comparing hub positioning flights (separate tickets) or airline stopover programs (e.g. Turkish Airlines Stopover, Icelandair, Qatar) on supplied fares.

## When not to use

- Live airfare discovery without supplied prices or a connected flight MCP/API.

## Multi-City & Stopover Evaluation Rules

1. **All-In Door-to-Door Comparison:** Never compare base airfare alone. Add inter-city rail/transfer costs (e.g. backtracking Shinkansen or airport transfer), checked baggage on each separate ticket, and any extra hotel night forced by a positioning flight.
2. **Separate-Ticket (Positioning) Risk Audit:** Whenever an itinerary combines separate PNRs (e.g. cheap LCC positioning flight + long-haul ticket), explicitly flag **no airline misconnection protection** and require a wide buffer (minimum 4–6 hours or overnight buffer before an international long-haul departure).
3. **Stopover Program Verification:** Airline stopover perks (free hotel nights, zero fare add-on) depend on exact ticket fare class, minimum layover length (typically >20h or >24h), and single-ticket issuance — flag these as **must-verify on airline's official stopover page**.
4. **Entry/Visa Check:** Leaving the airport during a stopover or self-transfer requires full **country entry admissibility** (not just airside transit).

## Output

Return a door-to-door routing comparison containing:

1. **Recommended Option & Risk Verdict** (clearly distinguishing single-PNR protected itineraries from separate-ticket self-transfers).
2. **All-In Cost Table** comparing each routing across base airfare, separate-ticket baggage fees, inter-city ground transfers, forced overnight hotels, and total door-to-door cost.
3. **Connection & Entry Risk Audit** highlighting misconnection exposure, minimum recommended self-transfer buffers, and stopover visa/entry admissibility requirements.
4. **Must-Verify Checks** (airline stopover fare-class eligibility, layover minimums, and any missing transfer/baggage quotes).
