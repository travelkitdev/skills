---
name: baggage-rules-checker
description: Checks a traveller's bags and packing list against the baggage rules that govern their actual itinerary - checked and cabin allowances, size and weight limits, excess fees, special items, and safety rules for batteries, liquids and dangerous goods. Works out which carrier's rules apply (operating vs marketing carrier, one ticket vs separate tickets), applies only rules quoted from the carrier's own pages, the traveller's booking or an official regulator, and shows the arithmetic. Use when a traveller asks "can I bring this", "how many bags do I get" or "will I pay for this bag". Never states an allowance, fee or limit from memory as current.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/baggage-rules-checker"
  version: "0.2.0"
---

# Baggage rules checker

Tell a traveller what they can bring, in which bag, and what it may cost, on **their** itinerary. Allowances and fees change often and differ by carrier, route, fare brand, cabin and status, so the answer comes from the carrier's current rules or the traveller's own booking, never from memory. Safety rules (batteries, liquids, dangerous goods) come from the regulator and the carrier, and the stricter one wins.

## When to use

- "How many bags can I check / take on board?", "Will this suitcase fit?", "What will an extra or heavy bag cost?"
- A packing list with items that may be restricted: power banks, spare batteries, e-cigarettes, liquids, medicines, sports equipment, mobility aids.
- An itinerary with several carriers, codeshares or separate tickets where it is unclear whose rules apply.

## When not to use

- A bag is already lost, delayed or damaged: use a disruption or passenger-rights skill.
- Customs allowances (duty-free amounts, food import rules): point to the destination's customs authority.
- Mobility-aid planning beyond the bag rules: use an accessible-travel skill.

## Workflow

1. **Collect the deciding facts** ([fact checklist](references/fact-checklist.md)): each segment's marketing and operating carrier, route, date, cabin and fare brand; one ticket or separate tickets; frequent-flyer status or card benefits if the traveller mentions them; each bag's dimensions and weight; items that may be restricted. Ask only for what changes the answer.
2. **Decide whose rules apply** with [governing rules](references/governing-rules.md). Separate tickets are separate baggage contracts: rules, fees and check-in are per ticket, and bags usually have to be collected and re-checked between them. On one ticket, the governing carrier can differ from the carrier operating a segment; for itineraries to or from the United States a US regulation decides (quoted in the reference).
3. **Get the rules.** Use, in order: rules the traveller pasted from the booking or carrier site; the governing carrier's current baggage page or booking (via a tool if you have one, cite URL and retrieval time); otherwise say you could not check and name the exact page type to check. Never fill a gap with a "typical" allowance, fee or size.
4. **Apply the rules item by item.** Convert units explicitly (1 kg = 2.2046 lb; 1 in = 2.54 cm) and show the comparison against each limit. For fees, quote the rule's amount and currency, multiply per bag and per segment or direction exactly as the rule says, and show the total.
5. **Check safety rules** with [safety rules](references/safety-rules.md): spare lithium batteries and power banks (including ICAO Addendum No. 1 to the 2025–2026 Technical Instructions / Doc 9284 limits of max 2 power banks per passenger and no recharging power banks on board, alongside FAA PackSafe watt-hour tiers), liquids at security, dangerous goods. Apply the regulator's rule where it is quoted in the reference, then tell the traveller the carrier and the departure airport's security authority may be stricter.
6. **Report** in the output format below. Separate what is confirmed by a quoted source from what still has to be verified.

## Rules

- **No invented numbers.** No allowance, piece count, weight, dimension, fee or battery limit unless it comes from the traveller's documents, a quoted carrier rule or the regulator text in the references. If you don't have it, say "not confirmed" and where to check.
- **Cite every rule** you apply: source (carrier page, booking, regulator), and the date you or the traveller retrieved it. Rules copied by the traveller can be out of date: always tell them to re-check the carrier's current baggage page (and the booking) before travel.
- **Stay on the question.** Add safety or regulatory notes only when they concern an item, route or itinerary in the question; don't append generic battery, liquids or US-rule notes to a fee calculation.
- **Arithmetic is shown**: unit conversions, sums of dimensions, per-bag and per-segment fee multiplication.
- **Money:** decimal strings plus ISO 4217 code (`"75.00 EUR"`). Never convert currency without a stated rate, source and date.
- **Never pay, add bags or change a booking** for the traveller without explicit confirmation.
- When a rule is ambiguous, say so and recommend asking the carrier in writing.

## Output

1. **Whose rules apply** - per ticket and segment, with the reason.
2. **Bag-by-bag check** - item, applicable limit and source, the traveller's value, result (fits / over by X / not confirmed).
3. **Fees** - only from quoted rules, with the calculation; otherwise "not confirmed, check at ...".
4. **Restricted items** - where each item must go (cabin, checked, not allowed, airline approval needed) with the source.
5. **Verify before travel** - what is not confirmed and the exact place to check.
