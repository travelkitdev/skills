# NDC Offer & Order integration architecture

Production patterns for building flight booking and servicing integrations over IATA NDC (direct airline 17.2/18.2/21.3 and aggregators such as Duffel, Amadeus, Sabre and Travelport). Always confirm exact endpoint names and per-airline capability matrices in the aggregator/airline guide.

## 1. Offer TTL, Price Guarantee & Mandatory Re-Price

| Field                                        | Scope             | Meaning                                                                                               | Required backend behaviour                                                                                             |
| -------------------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `offer_expires_at`                           | Offer             | Instant after which the airline rejects the `offer_id`.                                               | Reject checkout if `now_utc >= offer_expires_at - safety_margin` (e.g. 60 s); trigger fresh `AirShopping`.             |
| `price_guarantee_expires_at`                 | Offer / OfferItem | Instant until which the quoted price is guaranteed (may be `null`).                                   | If `null` or passed, you **must** run `OfferPrice` / offer refresh immediately before `OrderCreate`.                   |
| `payment_required_by` (`payment_time_limit`) | Order / OrderItem | Deadline to settle payment on a held order (`null` or equal to creation time = instant payment only). | Only expose "Hold" UX if `payment_required_by` is explicitly returned in the future AND carrier supports `hold_order`. |

**Price-drift gate on `OfferPrice` before `OrderCreate`**:

- Compare `repriced_total` vs `checkout_displayed_total` using exact decimal strings (and verify currency matches).
- If `repriced_total > checkout_displayed_total`: abort `OrderCreate`, release/do not capture payment, return `409 PRICE_CHANGED` with old/new breakdown, and require fresh customer confirmation.
- If `repriced_total < checkout_displayed_total`: update captured amount to the lower price (or notify customer per business policy) before issuing.

## 2. Seat & Baggage Ancillaries

| Stage                        | NDC / Aggregator calls                                                                                                                             | Critical invariants                                                                                                                                                                                                                        |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Order-time (pre-booking)** | `SeatAvailability` + `ServiceList` (or `get_offer?return_available_services=true`) → `OfferPrice` (with selected service/seat IDs) → `OrderCreate` | Every ancillary ID is scoped to `(offer_id, passenger_id, segment_id)`. Re-price **with** selected ancillaries before `OrderCreate` so the final payment amount equals `base_offer + ancillaries`.                                         |
| **Post-order (servicing)**   | `OrderRetrieve` → `SeatAvailability` / `ServiceList` (with `order_id`) → `OrderReshop` / `OrderQuote` → `OrderChange` + payment                    | Not all NDC carriers support post-order paid bags/seats; check carrier capability flags. Record separate `order_item_id` / EMD (Electronic Miscellaneous Document) numbers for each ancillary so partial refunds/changes remain traceable. |

## 3. Schedule-change & airline-initiated change webhooks

1. **Receive & deduplicate**: key on `(provider, webhook_event_id)` or `(order_id, change_id)`. Verify webhook HMAC signature.
2. **Fetch canonical order**: call `OrderRetrieve` / `GET /orders/{id}` to obtain authoritative updated segments and `available_actions`.
3. **Classify severity**:
   - Minor time shift (e.g. < 15 min, same flight numbers, MCT intact) vs **Major / Involuntary change** (flight cancelled, misconnection/MCT broken, departure/arrival shift exceeding carrier involuntary-refund threshold, cabin downgrade, airport change).
4. **State transition**: move order to `schedule_change_pending_customer` (do **not** silently auto-accept major changes). Present explicit choices exposed by the carrier/aggregator (`accept_schedule_change`, `request_reaccommodation`, `request_involuntary_refund`).

## 4. Void vs Refund state machine

```text
[OFFER_QUOTED] --(OfferPrice ok + user confirmed)--> [ORDER_CREATING]
[ORDER_CREATING] --(timeout/5xx)--> [ORDER_RECONCILING] --(OrderRetrieve found)--> [ORDER_HELD | ORDER_TICKETED]
[ORDER_CREATING] --(confirmed, unpaid hold)--> [ORDER_HELD] --(Payment before PTL)--> [ORDER_TICKETED]
[ORDER_HELD] --(PTL expired / cancel before pay)--> [ORDER_CANCELLED_UNPAID]

[ORDER_TICKETED] --(cancel request)--> [CANCEL_QUOTE_PENDING]
  |--(inside carrier/BSP/ARC void window & void supported)--> [VOID_ELIGIBLE] --(confirm void)--> [ORDER_VOIDED] (full reversal, 0 airline penalty)
  |--(outside void window, refundable fare / invol waiver)--> [REFUND_QUOTED] --(confirm refund)--> [ORDER_REFUND_PENDING] --> [ORDER_REFUNDED]
  |--(non-refundable fare, airline credit eligible)--> [CREDIT_QUOTED] --(confirm)--> [ORDER_CANCELLED_WITH_CREDIT]
  |--(non-refundable, zero value)--> [CANCEL_ZERO_REFUND_WARNING] --(explicit customer ack)--> [ORDER_CANCELLED_NONREFUNDABLE]
```

**Mandatory cancellation guards**:

- **Never guess void deadlines or conflate settlement voids with US DOT 24-hour rules.** Settlement void windows depend on BSP/ARC billing cutoffs and timezone (often 23:59 local agency billing time on the day of issue, or ARC next-business-day settlement where applicable) plus airline NDC void support (`void_window_expires_at` from the aggregator/airline). Separately, the **US DOT 24-hour reservation rule** (`14 CFR 259.5(b)(4)`) obligates carriers to offer either a 24-hour fee-free hold or a 24-hour fee-free cancellation/refund on qualifying US-touching tickets purchased **directly from the airline** at least 7 days before departure — it does not automatically apply to agency/OTA bookings unless the airline or aggregator explicitly offers an equivalent policy in the order conditions or live cancel quote.
- **Quote-then-confirm two-step**: always create a cancellation quote first, verify `refund_amount`, `penalty_amount`, `refund_to` and `quote_expires_at`, obtain explicit confirmation, and only then execute confirm-cancel with an idempotency key.
