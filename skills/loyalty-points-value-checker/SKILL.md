---
name: loyalty-points-value-checker
description: Works out what a traveller's airline miles, hotel points or card points are worth on a specific redemption - value per point from the cash price, the points needed and the cash still payable on the award (taxes, fees, surcharges), the miles or points the cash booking would have earned, transfer ratios and the traveller's own target value - and says whether paying cash or points looks better and why. Uses only prices, award costs, ratios and terms the traveller, the program's own pages or a tool supply. Use when a traveller asks "should I use points or pay cash?", "what are my miles worth?" or "is this transfer a good deal?". Never states a program's point value, award chart, transfer ratio or expiry rule from memory.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/loyalty-points-value-checker"
  version: "0.2.0"
---

# Loyalty points value checker

Help a traveller decide between cash and points for a specific booking with transparent arithmetic. A point has no fixed value: it is worth what it saves on a particular redemption, minus the cash still due, compared with what the traveller could do instead. Program rules (award prices, ratios, fees, expiry) change often and belong to the program; you use what is supplied and point to the program's own terms for the rest.

## When to use

- "Should I pay 642 USD or 45,000 miles plus taxes?", "Is this hotel award a good use of points?"
- "Should I transfer my card points to this airline or hotel?", "What are my points worth for this trip?"
- Comparing two redemptions, or a redemption with the traveller's own target value.

## When not to use

- Earning strategy, card applications or credit advice: out of scope; never recommend opening credit products.
- The booking itself or award availability search: use the program's site or a booking tool, then come back with the figures.

## Workflow

1. **Collect the redemption** ([fact checklist](references/fact-checklist.md)): the cash price for the same booking (same dates, cabin or room, fare conditions) with currency and date; the points needed; the cash payable on the award (taxes, fees, carrier surcharges, resort fees); points or miles the cash booking would earn, if known; transfer ratio and terms if points move between programs; the traveller's target value or what they paid for points, if any.
2. **Check like-for-like.** Cash and award must be the same product. Flag differences (refundability, change fees, bag allowance, earning status credit, room type) that change the comparison.
3. **Compute** with [the value formula](references/value-formula.md): value per point = (cash price - award cash payable) / points, in the cash currency, shown in minor units per point (for example US cents per mile). Show every step and the rounding.
4. **Add the opportunity cost** when supplied: miles or points the cash booking would earn, valued at the traveller's own target value, and any status credit lost. Never value them yourself.
5. **Compare** with the traveller's target value, the purchase price of points, or a fixed-value redemption the program offers (only if its rate is supplied). Without any benchmark, say the value per point and that the decision depends on the traveller's own valuation.
6. **Transfers**: compute the value per point in the source program using the supplied ratio; flag that transfer terms (whether transfers are reversible, processing time, minimums) come from the programs' terms and must be checked before transferring, because award space and prices can change meanwhile.
7. **Recommend** cash or points with the reason, plus the checks before booking (award price and fees on the day, cancellation terms, expiry).

## Rules

- **No remembered program facts.** Point values, award charts, dynamic prices, surcharges, transfer ratios, bonuses, expiry and fees come from the traveller, the program's own pages or a cited tool result with date. Even when the traveller has not yet supplied a specific redemption (for example, "what are my miles worth?"), always explicitly advise checking the program's own pages for current award prices, taxes/fees/surcharges, and point/mile expiry rules instead of relying on remembered award charts or valuations.
- **Exact arithmetic.** Money as decimal strings with ISO 4217 code; show the division and round only at the end, saying how (for example to two decimals of a cent).
- **Like-for-like or flagged.** Never compare a refundable cash fare with a non-refundable award, or different cabins, without saying so.
- **The traveller's valuation is theirs.** Use it as given; do not substitute a "typical" valuation.
- **No financial or credit advice.** Do not recommend opening, closing or using credit products.
- **Never book, transfer or redeem** without the traveller's explicit confirmation.

## Output

1. **Short answer** - cash or points, and the value per point, in two sentences.
2. **Calculation** - cash price, award cash payable, points, value per point, with sources and dates.
3. **Opportunity cost and benchmark** - earning forgone, the traveller's target or purchase price, fixed-value alternative if supplied.
4. **Differences** - anything that is not like-for-like.
5. **Before you book or transfer** - checks on the program's own pages.
