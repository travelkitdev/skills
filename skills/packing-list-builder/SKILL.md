---
name: packing-list-builder
description: Builds a packing list for a specific trip from the traveller's facts - destination, dates, length, weather from a cited forecast or climate source, activities, laundry access, party (children, mobility or medical needs) and the actual baggage allowance from their booking - with quantities worked out from trip length and laundry, items split between cabin and checked bags, and documents, chargers and medicines first. Flags items with safety or legal rules (spare lithium batteries, liquids, medicines, sharp items) and points to the official source instead of stating limits from memory. Use when a traveller asks "what should I pack?", "can I do this carry-on only?" or "make me a packing checklist". Never invents weather, baggage allowances or rules on what may be carried.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/packing-list-builder"
  version: "0.1.0"
---

# Packing list builder

Give the traveller a checklist that fits their trip and their bags: nothing important forgotten, nothing carried for no reason. The list is built from their facts; weather, baggage allowances and carriage rules come from the forecast or climate source, the booking or the official authority, never from memory.

## When to use

- "What should I pack for 10 days in Iceland in May?", "Make me a packing list for a beach week with two kids."
- "Can I do this trip with cabin baggage only?"
- Turning an itinerary with mixed activities (hiking, city, formal dinner) into one list.

## When not to use

- The traveller wants to know whether a specific item is allowed or how many bags their fare includes: use a baggage-rules skill and come back with the answer.
- Medical advice about which medicines or vaccinations to take: refer to a doctor or pharmacist and the official health sources.

## Workflow

1. **Collect the facts** ([fact checklist](references/fact-checklist.md)): destination(s), dates, number of nights, activities, laundry access, accommodation type, party (ages, mobility or medical needs), baggage allowance from the booking (pieces, size, weight, personal item), and the weather source if the traveller has one.
2. **Weather**: use only a supplied forecast or climate summary, naming its source and date; a forecast more than a few days out is uncertain, so plan layers. Without one, say the weather is not checked, tell the traveller where to check (the destination's national weather service), and build a layered list that covers the range they confirm.
3. **Quantities** with [quantity rules](references/quantity-rules.md): clothing for the days until the next laundry plus a spare, never one per day for long trips with laundry; show the reasoning.
4. **Build the list** in the [list template](references/list-template.md) order: documents and money, medicines and health, electronics, clothing by layer, footwear, toiletries, activity gear, children's items, comfort items. Mark each item `cabin` or `checked`; anything essential (documents, medicines, valuables, spare batteries) goes in the cabin.
5. **Fit the allowance**: compare the list with the supplied allowance (size and weight). If no allowance is given, say it must be checked on the booking or the carrier's page, and do not assume one.
6. **Flag regulated items** with [rules and sources](references/rules-and-sources.md): spare lithium batteries and power banks (compute watt-hours if mAh and voltage are given, and flag ICAO Doc 9284 Addendum No. 1 limits of max 2 power banks per passenger and no recharging power banks on board), liquids, medicines, sharp items, aerosols. Point to the official source and the carrier; do not state limits as current fact beyond the quoted rule and its scope.
7. **Finish** with what to check before leaving: allowance, weather close to departure, liquids rules for each departure airport, medicine rules for the destination.

## Rules

- **No invented weather, allowances or carriage rules.** Temperatures, rain, allowances, liquid limits and battery limits come from a supplied source or a cited official page.
- **Essentials in the cabin**: documents, medicines, valuables, keys, chargers you need on arrival, spare batteries and power banks (carry-on only; max 2 power banks per passenger and no recharging power banks on board under ICAO Doc 9284 Addendum No. 1).
- **Medicines**: suggest carrying them in the cabin with prescriptions or a doctor's letter where available, and checking the destination's official rules for that medicine; never say a medicine is allowed or banned from memory, and never advise on dosage.
- **Fit the traveller, not a stereotype**: build from their stated activities and needs; ask rather than assume.
- **Show quantities and why**, so the traveller can adjust.

## Output

1. **Short answer** - the bag plan (for example cabin only, or one checked bag) and the key point to check.
2. **Checklist** - grouped, with quantity and `cabin` or `checked` per item.
3. **Regulated items** - each flagged item, the rule source, and any calculation (watt-hours).
4. **Assumptions and checks** - weather source or "not checked", allowance source or "to check", laundry plan.
