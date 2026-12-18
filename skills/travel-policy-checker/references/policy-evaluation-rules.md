# Corporate travel policy evaluation rules

Deterministic evaluation rules for checking candidate business-trip segments against a supplied corporate travel policy.

## 1. Clause verdict taxonomy

| Verdict          | Meaning                                                                                                                             | Action                                                                                            |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `compliant`      | Candidate explicitly satisfies the policy clause with verified arithmetic.                                                          | Allowed without exception.                                                                        |
| `needs_approval` | Candidate exceeds a soft threshold or uses a non-preferred option that the policy allows with pre-trip sign-off.                    | Name the exact approver role and required justification from the policy.                          |
| `hard_violation` | Candidate breaches a mandatory ban or hard cap with no standard self-book path (or exceeds the maximum approvable tier).            | Block self-booking; state the policy clause and whether an executive override exists in the text. |
| `unknown`        | A required input (e.g. pre-tax rate, FX rate, city tier, booking date, flight block time, traveller grade) is missing or ambiguous. | Do not pass or fail; list the exact missing fact.                                                 |
| `not_covered`    | The supplied policy text has no rule for this travel mode or attribute.                                                             | State clearly that the policy is silent; do not invent a rule.                                    |

## 2. Common corporate policy traps

| Policy area                      | What to verify explicitly                                                                                                                                                                                                                         | Frequent error to avoid                                                                                                            |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Cabin class by duration**      | Check whether the threshold applies to **individual nonstop flight block time** or **total door-to-door / itinerary duration** (including layovers), and whether `<` vs `>=` applies at the boundary (e.g. exactly 6h 00m).                       | Counting a 2h layover to push a 5h flight over a 6h Business Class threshold when the policy specifies single-segment flight time. |
| **City-tier nightly hotel caps** | Match city + country to the policy's tier table (or explicit `default` tier). Compare **nightly room rate** (not multi-night total) on the **exact tax basis** stated in the policy (`pre_tax_room_only` vs `tax_inclusive`).                     | Comparing a 3-night total or a tax-inclusive gross rate against a pre-tax nightly cap.                                             |
| **Advance-booking window**       | Count calendar days between `booking_date` and `departure_date` (or `check_in_date`). Check whether domestic vs international windows differ.                                                                                                     | Confusing business days with calendar days or applying the domestic window to an international trip.                               |
| **Rail-over-air mandate**        | Check rail journey-time ceiling (e.g. rail `<= 3h 30m` city-centre to city-centre) and whether the policy mandates rail in Standard or First class instead of short-haul flights.                                                                 | Approving a short-haul flight when a supplied compliant rail option exists under the policy's rail mandate.                        |
| **Preferred suppliers**          | Check whether preferred airlines/hotels/rail carriers are **mandatory** or **preferred within a price tolerance** (e.g. non-preferred allowed if >= 10% cheaper).                                                                                 | Flagging a non-preferred supplier as a hard violation when the policy only marks it soft/preferred.                                |
| **Approval escalation**          | Collect every violated/soft clause across the entire trip. If clause A requires `Direct Manager` and clause B requires `VP + Travel Desk`, surface the full required chain without dropping lower/parallel sign-offs if the policy mandates both. | Dropping a secondary Finance/Travel Desk approval when escalating to a VP.                                                         |

## 3. Currency and arithmetic rules

- Never convert between currencies without a **caller-supplied FX rate** (or policy-specified conversion table). If currency differs and no rate is supplied, set the cap verdict to `unknown` and request the FX rate or quote in policy currency.
- Represent all amounts as decimal strings with ISO 4217 codes (`USD 315.00`) and show exact deltas (`USD 315.00 - USD 275.00 = +USD 40.00 (+14.55%)`).
