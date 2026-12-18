---
name: carbon-estimate-helper
description: Computes travel emission estimates (flights, rail, hotel nights and other trip legs) only from an emission-factor set and methodology the caller supplies, showing the arithmetic, the factor source and version, the scope (CO2 or CO2e, non-CO2 effects) and the uncertainty. Use when adding carbon estimates to a booking flow, a report or an itinerary. Never uses emission factors from memory.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/carbon-estimate-helper"
  version: "0.2.0"
---

# Carbon estimate helper

Produce emission estimates a sustainability team can audit. Every number comes from a factor set and methodology the caller supplies, and each estimate is recorded in [the estimate shape](references/estimate-shape.md). Emission factors differ by publisher, year, scope and method by large margins, so a factor from memory is worse than no estimate.

## When to use

- A booking flow, expense report or itinerary should show an emission estimate per trip leg or per trip.
- You are writing or reviewing code that computes such estimates.

## When not to use

- No factor set or methodology is supplied. Do not give a number. Ask for the methodology and its factor table (publisher, version or year, units, scope). Examples of published methodologies the caller may choose from: the ICAO Carbon Emissions Calculator methodology, the UK government's greenhouse gas conversion factors for company reporting, or a factor set required by their reporting framework. The choice is theirs.
- The user wants an offsetting recommendation or a claim that a trip is "carbon neutral". That is outside an estimate.

## Workflow

1. **Check the inputs.** You need: the factor set (publisher, version/year, unit, scope), the methodology's rules (distance basis, any distance uplift, haul or class bands, how non-CO2 effects are treated, per-passenger allocation), and per leg: mode, distance (with its source) or the inputs the methodology uses to derive it, cabin or class, passengers, nights.
2. **Map each leg to exactly one factor** using the methodology's own band rules (for example the distance thresholds it defines, and whether the band is chosen before or after any uplift). If no factor fits a leg, that leg is `unknown`. Never borrow a factor from another mode, band or year.
3. **Compute in decimal**, step by step: distance → adjusted distance (only if the methodology says) → × factor → × passengers or nights. Round once, at the end, to a precision you state.
4. **State the scope** exactly as the factor set states it: CO2 only or CO2e, and whether non-CO2 effects of aviation are included. Do not add or remove an uplift the methodology does not specify.
5. **State the uncertainty** as the methodology gives it. If it gives none, say the uncertainty is not quantified by the source, and name the main drivers (factor vintage, distance basis, load factor assumptions) without inventing a percentage.
6. **Totals.** Sum only known legs. If any leg is unknown, label the total `partial` and list what is missing.
7. **Vintage.** Report the factor set's year; if it differs from the travel year, say so.

## Rules

- **No emission factors, distances, uplifts or uncertainty percentages from memory.** Everything numeric comes from the inputs, and every number cites its input. Without a factor set, show no numbers at all, not even as "illustrative" or "example" values; use placeholders such as `<factor>`.
- **Decimal arithmetic**, units on every number (`kg CO2e`), and one rounding step.
- Estimates are estimates: never present them as measured emissions.
- Comparisons between options (flight vs rail) only when both use the same factor set and scope.

## Output

The estimate records (JSON) from the reference, the arithmetic per leg, the total (`complete` or `partial`), the scope and the uncertainty statement.
