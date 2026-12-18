# Cruise comparison rules & checklists

Domain rules for comparing ocean and river cruise sailings accurately from supplied quotes.

## 1. True all-in price components

Always normalize every sailing to the exact same mandatory baseline before comparing:

```text
Mandatory Total (Cash) =
  (Base Fare x Guests + Single Supplement if applicable)
  + Port Taxes & Government Fees (x Guests)
  + Mandatory Daily Gratuities / Service Charge (Daily Rate x Nights x Guests)
```

| Item                                    | Include in mandatory cash total?          | Notes                                                                                                                                                   |
| --------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base cruise fare                        | Yes                                       | Watch for "per person double occupancy" quotes when comparing solo or 3-guest cabins.                                                                   |
| Port taxes & fees                       | Yes                                       | Some feeds bundle them into headline fare (e.g. post-2024 US all-in pricing rules), others list them separately — never double-count or omit.           |
| Daily gratuities / crew service charge  | Yes (label `prepaid` vs `billed_onboard`) | River and luxury lines often include gratuities (`included: true`); mainstream ocean lines frequently add USD/EUR 16–22+ per person per day onboard.    |
| Drink / Wi-Fi / Specialty dining bundle | Separate comparison row                   | Compare `base_only` vs `all_inclusive_tier` explicitly so an inclusive river/premium sailing is not unfairly penalized against a bare-fare ocean quote. |
| Onboard credit (OBC)                    | **No** (separate line)                    | OBC cannot pay the cruise fare at checkout and is often non-refundable if unused.                                                                       |

## 2. Port hours, tenders & distant ports

| Factor                                     | Impact on real sightseeing time                                                                                                                                                          |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **All-aboard cutoff**                      | Typically 30–60 min before scheduled departure (deduct from gross docked window).                                                                                                        |
| **Tendered port** (`berth_type: "tender"`) | Passengers shuttle ashore on tender boats; subtract ~45–90 min round-trip overhead and flag higher weather-cancellation risk (priority often goes to suites and ship-booked excursions). |
| **Distant port-to-city gateway**           | Examples: Civitavecchia ↔ Rome (~75–90 min each way), Livorno ↔ Florence (~90 min), Le Havre ↔ Paris (~2.5–3 h), Zeebrugge ↔ Bruges (~30–45 min) / Brussels (~90 min).                   |
| **Overnight port call**                    | High value: enables evening dining ashore and removes next-morning disembarkation rush.                                                                                                  |

## 3. Cabin & fare-type risk flags

- **`GTY` (Guarantee cabin)**: You pay for a minimum category (e.g. `Balcony GTY`), and the cruise line assigns the exact stateroom any time up to embarkation. Risks: obstructed view, under pool deck/nightclub, extreme forward/aft pitch motion, non-adjacent rooms for families.
- **Obstructed view**: Lifeboats or structural steel blocking part of the balcony/window — always flag if indicated in the quote.
- **River vs Ocean cabin notes**: River ships rarely have sea days (sailing mostly overnight or scenic daytime cruising) and dock close to town centres, but face **water-level risk** (high/low river water can cause ship swaps or coach transfers).

## 4. Embarkation & disembarkation airport margins

- **Embarkation**: Measure from `flight_scheduled_arrival` to **`ship_all_aboard_cutoff`** (typically 90–120 min before sail-away for international embarkation — use the quote's explicit cutoff if supplied). Deduct immigration/baggage (~45–60 min international, ~30 min domestic) + ground transfer time.
  - Any **same-day international flight** landing < 5–6 hours before all-aboard is `high_risk` / `insufficient`; strongly advise arriving at least **1 day prior** (missed embarkation means catching the ship at a later port at traveller expense, or forfeiting the cruise under cabotage rules like US PVSA).
- **Disembarkation**: Measure from `ship_scheduled_arrival` to `flight_departure`. Deduct port clearance + disembarkation wait (~60–90 min unless self-assist walk-off) + port-to-airport transit + airline check-in/security cutoff (2–3 h international, 1.5–2 h domestic).
