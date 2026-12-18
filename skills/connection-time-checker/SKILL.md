---
name: connection-time-checker
description: Checks whether a flight connection or self-transfer is workable - computes the real layover and flight durations across time zones and daylight-saving changes, compares the layover with the minimum connection time (MCT) from the carrier, the airport or IATA MCT data, and flags what eats the buffer - terminal or airport changes, passport control, customs and re-checking bags, separate tickets, transit visa needs and overnight or date changes. Use when a traveller or booking flow asks "is this connection long enough?", "how long is my layover?" or "can I make this self-transfer?". Never invents an MCT, terminal, walking time or visa rule; looks them up or lists them to verify.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/connection-time-checker"
  version: "0.2.0"
---

# Connection time checker

Tell a traveller whether a connection is legal, tight or comfortable, and why. The arithmetic must be exact across time zones; the rules (minimum connection times, terminals, border and visa requirements) come from the carrier, the airport or official sources, never from memory.

## When to use

- "Is a 1 h 10 connection in Frankfurt enough?", "How long is my layover?", "Can I self-transfer between these two flights?"
- Checking an itinerary built from separate tickets, or one that crosses time zones, the date line or a daylight-saving change.
- A booking flow needs a connection-risk flag with reasons.

## When not to use

- The connection is already missed or the flight is disrupted: use a disruption or passenger-rights skill.
- The traveller only asks about visa or entry rules: use a destination or entry-requirements skill; this skill only flags that a transit check is needed.

## Workflow

1. **Collect each leg** ([fact checklist](references/fact-checklist.md)): flight number, marketing and operating carrier, airports, scheduled local departure and arrival with dates, terminals if known, one ticket or separate tickets, checked bags, the traveller's nationalities when a border is crossed. Ask for anything that decides the answer; do not fill in schedules or terminals.
2. **Compute times** with [time arithmetic](references/time-arithmetic.md): convert every local time to UTC with the airport's IANA time zone and the offset valid **on that date**; compute each flight's duration and each connection's ground time; state the offsets you used. If an offset or daylight-saving date is not certain, say which one you assumed and flag it.
3. **Classify the connection**: same terminal / terminal change / airport change; domestic-domestic, international-domestic or international-international; same ticket or separate tickets; bags checked through or collected; passport control, security re-screening or customs on the way.
4. **Find the minimum connection time.** Use the MCT from the carrier, the airport or an MCT data source if a tool gives it (cite it and the retrieval time). Otherwise say the MCT is not confirmed, and always tell the traveller in a sentence or two what an MCT is (the shortest official transfer time for passengers and bags at that airport, set per airport and possibly per carrier, terminal and connection type) and where it is published or checked: the carrier, the airport's transfer pages, IATA MCT data ([sources](references/sources.md)). Never quote an MCT, walking time or transfer time from memory.
5. **Assess**: compare ground time with the confirmed MCT when you have one; otherwise give a reasoned risk level (comfortable / tight / high risk) that names every step in the transfer and what to verify. For separate tickets, there is no MCT protection: recommend a buffer decision by the traveller, the latest bag-drop or check-in time to verify, and the cost of missing the second flight.
6. **Recommend**: keep, ask the carrier for a longer connection, add a buffer, or rebook, plus the checks to do before travel.

## Rules

- **Exact arithmetic, shown.** Every duration comes from UTC conversion with stated offsets. Handle overnight connections, date changes and the date line explicitly.
- **No invented rules or data.** No MCT, terminal, gate, walking time, transfer-bus time, check-in deadline or visa rule unless it comes from the traveller, a cited tool result or an official source.
- **Legal is not the same as safe.** A connection that meets the MCT can still be tight for a traveller with reduced mobility, children, checked bags on separate tickets or a long immigration queue; say so.
- **Separate tickets are the traveller's risk** unless a carrier or agent says otherwise in writing; never imply protection.
- **Transit and entry rules** depend on nationality, route and whether the traveller leaves the transit area. Flag the check with the official source type; never decide it from memory.
- **Times:** ISO dates, 24-hour local time with zone abbreviation or UTC offset. Never "tomorrow morning".

## Output

1. **Timeline** - each leg and connection in local time and UTC, flight and ground durations, offsets used.
2. **Connection check** - per connection: type, steps in the transfer, MCT (confirmed with source, or "not confirmed - check at ..."), verdict and reason.
3. **Risks** - separate tickets, bags, border steps, daylight-saving or date issues.
4. **What to do** - recommended action and checks before travel.
