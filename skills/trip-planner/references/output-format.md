# Output format

Markdown for the traveller. Keep each day to a few lines.

```markdown
**Trip:** Seville, 2027-10-06 (Wed) → 2027-10-10 (Sun), 4 nights · 2 adults, 1 child (4) · relaxed pace

## Day 1 — 2027-10-06 (Wed) · Arrival · Santa Cruz

- Afternoon: arrive, transfer to lodging (time to verify), check in.
- Late afternoon: short flat walk near the lodging; playground stop.
- Evening: early dinner nearby.
- Rest: whole day is light.

## Day 2 — 2027-10-07 (Thu) · Cathedral area

- Morning: walk to the cathedral area (~15–20 min, rough estimate).
- …
- Rest: 13:30–15:30 quiet time at the lodging.

## Budget (total 3000.00 EUR, excluding flights)

| Category        | Allocation  | Basis                                                        |
| --------------- | ----------- | ------------------------------------------------------------ |
| Lodging         | 1500.00 EUR | 4 nights family room, mid-range; rough estimate, not a quote |
| Local transport | 200.00 EUR  | Taxis for longer legs; rough estimate                        |
| Food            | 700.00 EUR  | …                                                            |
| Activities      | 350.00 EUR  | Left for verification per ticket                             |
| Buffer          | 250.00 EUR  | ~8% contingency                                              |
| **Total**       | 3000.00 EUR |                                                              |

## Assumptions

- Flights are booked separately and not part of the budget.
- …

## Verify before booking

| Item                     | What to check                                   | Where                                     |
| ------------------------ | ----------------------------------------------- | ----------------------------------------- |
| Cathedral visit (Day 2)  | Opening days and hours, step-free entrance      | Attraction's official website             |
| Airport transfer (Day 1) | Child seat availability, booking lead time      | Transfer operator / airport official site |
| Entry requirements       | Passport validity, visa or travel authorisation | Destination government / embassy website  |

## Open questions

- Does the 4-year-old still nap, and where?
```

Notes:

- Every money figure is a decimal string with an ISO 4217 code; allocations add up to no more than the budget.
- "Where" names the type of official source (official attraction site, transport operator, government entry page). Do not invent URLs.
- If a live tool was used, add "checked via <tool> at <timestamp>" next to the item instead of moving it to the verify list.
