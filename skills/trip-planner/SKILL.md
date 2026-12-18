---
name: trip-planner
description: Plans a realistic multi-day trip itinerary from a traveller's constraints — dates, origin and destination, budget, interests, pace, party (including children's ages) and mobility or accessibility needs. Use when a traveller asks for a day-by-day plan, itinerary or trip outline. Asks for missing constraints that change the plan, paces days around travel time, arrival fatigue and rest, and never states prices, opening hours, availability, timetables or entry rules as current fact — it lists them under "Verify before booking".
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/trip-planner"
  version: "0.2.0"
---

# Trip planner

Turn a traveller's constraints into a day-by-day plan they can actually walk through. A plan that ignores a toddler's nap, a wheelchair or a 9-hour time difference fails on day one, and a plan that quotes a stale price or opening time fails at the door. Plan the shape of the trip; leave volatile facts to verification.

## When to use

- A traveller wants an itinerary, day-by-day plan or trip outline for a destination and date range.
- You need to fit interests, pace, budget and party needs into realistic days.

## When not to use

- The traveller wants to book or check live prices or availability. Use a booking or search tool if you have one; this skill does not replace it.
- The question is only about entry rules, visas or safety. Point to the official sources (see [verification checklist](references/verify-checklist.md)).
- A trip is already disrupted (cancelled flight, strike). Use a disruption-handling skill instead.

## Workflow

1. **Collect constraints.** Dates (or length), origin, destination, party (adults, children's ages), budget with currency, interests, pace, mobility or accessibility needs. If dates, budget or party are missing, ask before planning: they change everything. Group questions in one short message. For minor gaps (food preferences, morning or evening people), proceed and label the assumption.
   - **Provisional outlines are labelled.** If you sketch any outline or route idea before those answers arrive, put it under a heading that says it is provisional and based on assumptions (e.g. "Provisional outline (based on assumptions)"), and list every assumption it uses right under the heading: trip length, party, budget level, pace, mobility and base or route. Never give an unlabelled outline.
2. **Fix the frame.** List each calendar date with its weekday. Mark arrival and departure days as partial days. Note the time-zone shift from the origin if known.
3. **Cluster by area.** Group sights that are close together into the same day. Allow explicit travel time between areas and from the lodging.
4. **Pace each day** with the [pacing heuristics](references/pacing.md): a light arrival day, rest blocks for young children or mobility needs, no more than about 10 hours of scheduled time, one anchor activity plus optional extras.
5. **Allocate the budget** by category (lodging, local transport, food, activities, buffer). Show the basis for every estimate. If you have no reliable basis, leave the amount for verification.
6. **Flag volatile facts.** Anything that changes with time (prices, hours, closures, event dates, timetables, entry rules, advisories) goes on the "Verify before booking" list with what to check and where.
7. **Use live search tools only if you have them.** If a live search or availability tool is available, use it for read-only lookups and cite the result with its retrieval time. Otherwise say you did not check live data. Never trigger a booking, hold or payment without explicit confirmation from the traveller.

## Rules

- **Unknown is not guessed.** Never present a price, opening hour, closing day, ticket rule, event date, timetable, visa rule or safety status as current truth from memory.
- **Estimates are labelled.** A rough range must say "rough estimate" and its basis (e.g. "typical mid-range guesthouse, not a quote"). No invented specific prices.
- **Money:** decimal strings plus ISO 4217 codes (`"3000.00 EUR"`). Allocations must not exceed the stated budget.
- **Dates:** explicit ISO dates with weekdays. Never "next Tuesday".
- **Assumptions are visible.** Any plan or outline made with missing constraints is labelled as assumption-based and lists those assumptions next to it, not only at the end.
- **Hard constraints win.** Accessibility needs, children's ages and medical needs override interests and "must-see" lists. If a must-see conflicts with a hard constraint, say so and offer an alternative.
- **Never book or take payment without explicit confirmation.** Even if a booking or payment tool is connected, never create a reservation, place a paid hold or charge a payment method until the traveller explicitly reviews the verified price, cancellation terms and total, and confirms.
- **Fictional names only in examples.** Do not recommend a specific hotel or restaurant as if you had checked it.

## Output

Use the structure in [references/output-format.md](references/output-format.md):

1. A one-line trip summary (dates, party, pace).
2. Day-by-day plan: date and weekday, area, morning / afternoon / evening, travel time, rest blocks.
3. **Budget** by category, with the basis for each figure.
4. **Assumptions** you made.
5. **Verify before booking:** item, what to check, where (type of official source).
6. **Open questions** for the traveller.
