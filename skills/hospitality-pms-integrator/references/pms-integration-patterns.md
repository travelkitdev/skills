# Hospitality PMS integration patterns

Concrete engineering reference for integrating modern cloud PMS platforms (Mews, Apaleo, Cloudbeds, Guesty and comparable hospitality APIs). Always verify exact endpoint paths, header names and rate limits in the target PMS vendor's current API documentation.

## 1. PMS integration nuances at a glance

| PMS       | Typical integration pattern                                                                                                     | Key operational quirks to design for                                                                                                                                                                      |
| --------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mews      | `EnterpriseId` / `ServiceId` scoped calls; thin webhooks (`General` events carrying entity IDs) + `UpdatedUtc` polling          | Webhooks are thin and at-least-once; re-fetch entities by ID and reconcile via `UpdatedUtc` intervals. Space categories (`ResourceCategoryId`) are distinct from assigned physical spaces (`ResourceId`). |
| Apaleo    | Property-scoped REST API (`propertyId`); separate Inventory, Rateplan, Booking and Finance domains; webhooks + folio accounting | Strict separation of Reservations, Rate Plans, Time Slices and Folios; taxes and city taxes post onto folio line items per night/guest.                                                                   |
| Cloudbeds | Property-scoped API (`propertyID`); webhooks for reservation/room-block/rate updates                                            | Rate plans vs room types and derived rate adjustments require preserving PMS restriction flags (`minLOS`, `maxLOS`, `closedToArrival`, `closedToDeparture`).                                              |
| Guesty    | Listing/unit-centric short-term rental PMS; calendar day blocks, cleaning/extra-guest fees, multi-channel inbox                 | Calendar availability is unit-level (often 1 unit = 1 listing, or multi-unit complexes); one-time fees (cleaning, linen, security deposit) must not be multiplied by nights.                              |

## 2. Webhook idempotency & out-of-order protection

1. **Verify & Ack fast**: Validate HMAC/secret header, persist raw event to durable queue/table, return `200`/`202` before downstream PMS calls.
2. **Deduplication table**:
   - Primary unique key: `(provider, property_id, event_id)` when the PMS emits a unique `event_id`.
   - Fallback hash key when no `event_id` exists: `(provider, property_id, entity_type, entity_id, event_type, entity_updated_at)`.
3. **Out-of-order guard (optimistic monotonic watermark)**:
   - Store `last_pms_updated_at` (or `pms_revision`) on each local mirrored entity.
   - When processing an event: **re-fetch canonical state from PMS** if the webhook payload is thin or lacks a monotonic version. Apply update only if `incoming.updated_at >= local.last_pms_updated_at` (or `incoming.revision > local.pms_revision`); otherwise record as stale/ignored.
   - Never let a late `reservation.modified` webhook revert a reservation already transitioned to `cancelled` unless the canonical PMS GET confirms reinstatement.

## 3. ARI (Availability, Rates, Inventory) sync windows

| Horizon        | Window              | Sync cadence / strategy                              | Why                                                                   |
| -------------- | ------------------- | ---------------------------------------------------- | --------------------------------------------------------------------- |
| Hot window     | Days `0..30`        | Event-driven webhook + delta poll every 1–5 min      | Highest booking velocity and overbooking risk.                        |
| Warm window    | Days `31..120`      | Delta poll every 15–30 min                           | Active leisure/corporate booking window; rate & LOS changes frequent. |
| Cold window    | Days `121..365+`    | Chunked batch sync (e.g. 30-day slices) every 4–24 h | Respects PMS date-range limits and rate quotas.                       |
| Reconciliation | Full active horizon | Daily checksum/full-slice sweep                      | Heals dropped webhooks or silent manual PMS overrides.                |

**Date & restriction rules**:

- Represent stay nights as **half-open property-local date intervals** `[check_in, check_out)` (`2026-06-10` to `2026-06-12` = nights of `2026-06-10` and `2026-06-11`).
- Evaluate `CTA` (Closed to Arrival) on `check_in`, `CTD` (Closed to Departure) on `check_out`, and `minLOS`/`maxLOS` on `check_in` (or per-night depending on PMS rule — check vendor docs) plus `stopSell` across every night in `[check_in, check_out)`.

## 4. Occupancy & tax split rules

Always separate every component in decimal strings (ISO 4217 currency):

```jsonc
{
  "currency": "EUR",
  "pricing_mode": "tax_inclusive | tax_exclusive",
  "nights": [
    {
      "stay_date": "2026-06-10",
      "room_net": "150.00",
      "extra_adult_net": "30.00",
      "child_net": "0.00",
      "vat_rate_pct": "10.0",
      "vat_amount": "18.00",
      "city_tax_per_adult": "3.50",
      "taxable_adults": 3,
      "city_tax_amount": "10.50",
      "night_gross_total": "208.50",
    },
  ],
  "one_time_fees": [
    {
      "code": "cleaning_fee",
      "net": "60.00",
      "vat": "6.00",
      "gross": "66.00",
      "payable_at": "prepaid | property",
    },
  ],
  "grand_total_gross": "274.50",
  "due_now": "264.00",
  "due_at_property": "10.50",
}
```

- **Tax-inclusive vs tax-exclusive**: When a PMS rate is `tax_inclusive` (common in EU/UK), compute `net = gross / (1 + vat_rate)` using the PMS's documented rounding precision; never add VAT a second time on top of a gross rate.
- **City / tourist tax**: Often excluded from online prepayment (`due_at_property`), charged per taxable guest per night, and exempt for children below a local statutory age threshold. Never fold `due_at_property` into prepaid card capture unless the PMS/municipality mandates prepaid collection.
- **One-time fees**: Never multiply cleaning or pet fees by the number of nights.

## 5. Overbooking safeguards checklist

1. **Live re-check** immediately before `POST /reservations` (inventory count `>= requested_units`, all restrictions satisfied, total price within tolerance).
2. **Idempotency / external reference**: Send a deterministic `external_booking_id` (or `Idempotency-Key` header if supported). On `5xx` or network timeout, **GET reservation by `external_booking_id`** before retrying — never blind-retry a `POST` create.
3. **Buffer / safety stock**: For properties without atomic PMS reservation locks (e.g. polled-only channels), support configurable safety-stock allocation or instant-failover manual confirmation when `available_units <= 1`.
4. **Conflict handling**: If a reservation arrives on a closed/sold-out night (race condition across two OTAs), never silently drop the booking; persist it in `overbooking_conflict` state, alert property operations immediately, and block automated room assignment until resolved.
