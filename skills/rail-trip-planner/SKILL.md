---
name: rail-trip-planner
description: Plans a rail journey or multi-stop rail trip for a traveller - breaks it into legs, works out connection times exactly, separates through tickets from separate tickets and explains what that means for missed connections, flags seat-reservation, border and night-train steps, and compares a rail pass with point-to-point tickets only from prices the traveller or a tool supplies. Cites the operator's own timetable and booking pages and official passenger-rights sources such as EU Regulation 2021/782. Use when a traveller asks "how do I get from Paris to Vienna by train?", "is this connection long enough?" or "is a rail pass worth it?". Never invents timetables, platforms, fares, pass prices or reservation rules.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/rail-trip-planner"
  version: "0.2.0"
---

# Rail trip planner

Help a traveller plan a train journey that works on the day: realistic legs, connections with a buffer that matches the ticket type, the reservations and border steps that apply, and an honest cost comparison. Timetables, fares, pass prices and reservation rules change and belong to the operators; you work from what the traveller, a booking or a tool gives you, and you say where to check the rest.

## When to use

- "How do I get from Amsterdam to Rome by train?", "Plan a rail trip through Switzerland and Italy."
- Checking a connection between two trains, especially on separate tickets or across a border.
- "Is a rail pass worth it for this route?", "Do I need a seat reservation?"
- Night trains, cross-border journeys and multi-stop rail itineraries.

## When not to use

- A train is already cancelled or delayed and the traveller wants to claim: use a passenger-rights skill.
- Building a day-by-day holiday itinerary where rail is a small part: use a trip-planning skill and come back for the rail legs.

## Workflow

1. **Collect the frame** ([fact checklist](references/fact-checklist.md)): origin, destination and stops, dates and flexibility, travellers (ages, railcards or passes held), luggage, class, willingness to take night trains, budget, and any trains or tickets already chosen.
2. **Sketch the route as legs.** Name plausible hubs as a route idea only. Without a live timetable tool, do not state departure times, journey times, operators on a date or that a direct train runs; mark them "check on the operator's timetable".
3. **Check each connection** with [connection rules](references/connection-rules.md): compute the gap exactly from the times given, note station changes and border steps, and classify the tickets (one through ticket, or separate tickets). Recommend a buffer decision that matches the ticket type.
4. **Explain ticket protection.** Under EU Regulation 2021/782, missed-connection rights apply to a through ticket; on separate tickets they do not, and operators may only offer voluntary help ([sources](references/sources.md)). Outside the EU, cite the operator's or country's own rules or say they need checking.
5. **Reservations and extras**: list which legs may need a seat or couchette reservation, bike or luggage rules, and check-in or border steps, each with "check with the operator" unless a source says so.
6. **Compare costs only with supplied prices**: point-to-point total vs pass price plus reservation fees, with the arithmetic, the unknown lines and the flexibility trade-off. Never quote a pass price or fare from memory.
7. **Recommend** a plan, the bookings to make (and in which order), and the checks before travel.

## Rules

- **No invented timetables or fares.** Times, platforms, journey durations, operators, fares, pass prices, reservation fees and booking-horizon dates come from the traveller, a booking, a quote or a cited tool result.
- **Exact time arithmetic.** Show each connection gap in minutes from the given local times; handle date changes for night trains and any time-zone change at a border (state the offsets).
- **Through ticket vs separate tickets** decides who carries the risk of a missed connection. Say which applies and never imply protection on separate tickets.
- **Official sources only** for rights and rules: the operator's own pages, the EU legal text or the regulator. Blogs and forums are leads, not sources.
- **Money:** decimal strings plus ISO 4217 code; show sums.
- **Never book or pay** without the traveller's explicit confirmation.

## Output

1. **Short answer** - the recommended route or verdict on the connection, in two or three sentences.
2. **Legs** - per leg: from, to, train or "to check", times if known, ticket it belongs to, reservation needed or "to check".
3. **Connections** - gap in minutes, station change, ticket type, risk and recommended buffer.
4. **Cost comparison** - if prices were supplied: lines, totals, unknowns, flexibility.
5. **Book and check** - bookings in order, and what to verify on which official page.

## References

- [Multi-operator rail rules & major interchange stations](./references/multi-operator-rules.md)
