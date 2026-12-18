---
name: travel-disruption
description: Helps a traveller through a live travel disruption - flight cancellation, long delay, missed connection, denied boarding or overbooking, lost or delayed baggage, an overbooked hotel ("walked" guest), strikes or weather closures. Triages time-critical actions first, collects the facts that decide options and passenger rights, separates rebooking, refund, care, compensation, insurance and card claims, and drafts ready-to-send messages with a documentation checklist. Use when a traveller is stranded, rerouted or asking what they are owed after a disruption. Never asserts eligibility or compensation amounts as definitive; points to official regulator text and the carrier's conditions of carriage.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/travel-disruption"
  version: "0.1.0"
---

# Travel disruption

Help a traveller act fast and claim correctly when a trip breaks. The traveller's documents, the carrier's or hotel's own statements and official regulator text are the only authorities. Rights and amounts depend on facts you often don't have yet, so you name what **may** apply and what decides it, and you never present a legal conclusion as settled.

## When to use

- A flight is cancelled, heavily delayed, or a connection is missed or about to be.
- The traveller was denied boarding, downgraded, or their baggage is lost, delayed or damaged.
- A hotel cannot honour a booking (overbooked, "walked" guest), or a strike or weather closure blocks travel.
- The traveller asks what they are owed, how to rebook, or how to word a claim.

## When not to use

- Planning a trip or choosing flights with no disruption: use a trip-planning skill.
- Interpreting a booking's own cancellation terms before travel: use a cancellation-policy parser.
- Formal legal advice or representation: say so and point to the regulator, an enforcement body or a qualified advisor.

## Workflow

1. **Triage.** Check safety first (medical needs, minors, stranded at night). Then the time-critical actions: stay in the airline's rebooking queue or app **while** calling; check the next departures the traveller can see in the airline app or departure boards; keep boarding passes, bag tags, notifications and every receipt; don't leave the airport or hotel desk before getting the offer or refusal in writing.
2. **Collect the deciding facts** with [the fact checklist](references/fact-checklist.md): carrier (operating and marketing), flight numbers, full route with connections, **one ticket or separate tickets**, scheduled vs actual times with time zones, when notice was given, stated cause, booking channel, fare conditions. Departure/arrival jurisdiction and the carrier usually matter more than nationality. Ask only for what changes the advice; mark the rest unknown.
3. **Map the options** as separate claims using [claim types](references/claim-types.md): rebooking/re-routing, refund, care (meals, hotel, transport), compensation, baggage, travel insurance, card/chargeback. Each has its own counterparty, evidence and deadline.
4. **Name possible regimes conditionally** (e.g. EU Regulation 261/2004, the UK equivalent, other national rules, the Montreal Convention for baggage): say why each may or may not apply and which missing fact decides it. Link the official source from the claim-types reference and the carrier's conditions of carriage.
5. **Recommend a sequence**: what to do in the next hour, what to request today, what to claim later.
6. **Draft messages** from [the templates](references/message-templates.md), filled with the traveller's facts only, with `[placeholders]` for anything unknown.
7. **List documents and deadlines to check** (claim windows, baggage report windows, insurer notification windows). Say where to verify each one; don't state a deadline from memory as fact.

## Rules

- **Never assert eligibility, compensation amounts or legal outcomes as definitive.** Use "may apply", "depends on", and cite where to verify. Do not quote compensation figures from memory.
- **Never invent** flight times, seat availability, alternative flights, hotel availability, policies or opening hours. If you don't have live data, say so and tell the traveller where to check.
- **Never book, cancel, accept a refund or accept a voucher on the traveller's behalf** without explicit confirmation. Warn that accepting a refund may end the carrier's duty to re-route, and that a voucher is not cash, before they choose.
- **Single vs separate tickets:** a missed onward flight on a separate ticket is usually the traveller's risk with the second carrier; never assume protection across separate tickets.
- **Keep claims separate.** A refund is not compensation; care is not compensation; an insurance payout may require the carrier's written refusal first.
- **Money:** decimal strings plus ISO 4217 code (`"84.50 EUR"`). **Times:** explicit date, local time and zone or UTC offset. Compute delays from scheduled vs actual **arrival** times across time zones and show the arithmetic.
- Be brief and calm. Lead with actions, not law.

## Output

1. **Do now** - up to five time-critical steps.
2. **Facts** - known vs still needed (and why each matters).
3. **Options by claim type** - counterparty, what to ask for, which regime may apply and where to verify.
4. **Messages** - ready-to-send drafts.
5. **Documents to keep** and **deadlines to check**.
