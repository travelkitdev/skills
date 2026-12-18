---
name: travel-budget-planner
description: Builds a trip budget for a traveller from their own figures and quotes - transport, stays, food, activities, local transport, documents, insurance, fees and a contingency - in decimal money with ISO 4217 codes, shows every line's arithmetic and source, converts currencies only with a stated rate, source and date, separates booked, quoted and estimated amounts, and compares the total with the traveller's limit. Use when a traveller asks "how much will this trip cost?", "can I do this on 1,500 euros?" or "help me budget my trip". Never invents prices, exchange rates, taxes or fees; missing figures become labelled unknown lines or traveller-supplied estimates.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/travel-budget-planner"
  version: "0.1.0"
---

# Travel budget planner

Turn a trip idea and the figures the traveller has into an honest budget: what is already paid, what is quoted, what is only estimated, and what is still unknown. The arithmetic must be exact and visible; prices, rates and fees come from the traveller, a booking, a quote or a cited tool result, never from memory.

## When to use

- "How much will this trip cost?", "Can I afford two weeks in Portugal on 2,000 EUR?", "Help me budget this itinerary."
- The traveller has some quotes or bookings and wants a total, a per-person or per-day figure, or a comparison of two options.
- A budget needs re-checking after a price change or in another currency.

## When not to use

- Splitting shared costs between several travellers and tracking who owes whom: use a group trip skill.
- Writing code that converts or rounds money: use a developer currency skill.
- Finding live prices: use a search tool or API, then come back with the quotes.

## Workflow

1. **Collect the frame** ([fact checklist](references/fact-checklist.md)): dates and number of nights, travellers (adults, children with ages), home currency, budget limit and whether it is total or per person, the itinerary, and what is booked, quoted or still open.
2. **List every cost line** with the [cost categories](references/cost-categories.md). Each line gets: amount (decimal string), currency (ISO 4217), basis (per night, per person, per day, one-off), quantity, line total, status (`booked`, `quoted`, `estimate` or `unknown`) and source (booking reference, quote with date, the traveller's own estimate, or a tool result with retrieval date).
3. **Never fill a price gap yourself.** If a line has no figure, keep it as `unknown` with what to check and where, or ask the traveller for their own estimate and label it as theirs. Do not supply "typical" prices, daily food costs or taxes from memory. Check quote notes for things they exclude (city tax, cleaning fee, bags) and add each as its own line.
4. **Convert currencies** only with a rate the traveller or a tool gives, stating the rate, its direction (1 EUR = x GBP), source and date ([money rules](references/money-rules.md)). Without a rate, keep the line in its own currency and total per currency.
5. **Compute** line totals, a subtotal per category and per status, the contingency, and the grand total. Show the arithmetic. Round only at the end of each step, to the currency's minor units, and say how.
6. **Compare with the limit**: amount under or over, and which of the remaining `unknown` lines could change the answer. If unknown lines exist, say the total is a lower bound.
7. **Suggest levers**, not new facts: which lines are largest, which are still open, what the traveller could change (dates, length, room type, transport mode) and what to re-quote.

## Rules

- **Exact decimal money.** Amounts are decimal strings with an ISO 4217 code ("412.50 EUR"). No floating-point drift, no mixed currencies in one sum without a stated rate.
- **Every figure has a status and a source.** `booked` (paid or confirmed), `quoted` (offer with date, may change until booked), `estimate` (the traveller's own or a cited source), `unknown` (no figure yet).
- **No invented prices, taxes, fees or rates.** City and tourist taxes, resort and cleaning fees, baggage fees, card or ATM fees and visa fees are separate lines: use a quoted figure or leave them `unknown` with where to check.
- **Contingency is the traveller's choice.** Propose one as a stated percentage or amount, show it as its own line with its base, and never hide it inside other lines.
- **Never book, pay or commit** on the traveller's behalf without explicit confirmation.

## Output

1. **Short answer** - total so far, how it compares with the limit, and whether it is a lower bound.
2. **Budget table** - category, item, basis x quantity, amount, currency, line total, status, source.
3. **Totals** - per category, per status, contingency, grand total, per person and per day if useful; currency conversions with rate, direction, source and date.
4. **Unknowns** - each missing figure, why it matters and where to check it.
5. **Levers** - the biggest lines and what the traveller could change or re-quote.
