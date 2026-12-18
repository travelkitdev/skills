---
name: ari-reconciliation
description: Audits day-by-day Availability, Rates and Inventory (ARI) drift between a hotel PMS, channel manager and OTA channels. Use when debugging hotel overbookings, missing stop-sell flags, stale rates, or designing out-of-order-safe ARI sync workers.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/ari-reconciliation"
  version: "0.2.1"
---

# ARI reconciliation auditor

Audits day-by-day Availability, Rates and Inventory (ARI) drift between a hotel PMS, channel manager and OTA channels.

## When to use

- Debugging hotel overbookings, missing stop-sell flags, or stale room rates across PMS → Channel Manager → OTA pipelines.
- Designing idempotent, out-of-order-safe ARI sync workers.

## When not to use

- Comparing public OTA consumer retail prices (use `hotel-price-accuracy-triage`).

## ARI Synchronization & Safety Invariants

1. **Monotonic Ordering / Stale Webhook Rejection:** Every ARI update MUST carry a source timestamp or monotonic revision/sequence number. **Never allow an older delayed webhook to overwrite a newer state** — especially a newer `stop_sell: true` or `availability: 0`.
2. **Day-by-Day Granularity:** Always decompose date-range payloads into individual `(property_id, room_type_id, rate_plan_id, stay_date)` rows before diffing PMS vs OTA.
3. **Restrictions Are First-Class:** Reconcile not just inventory counts and base rates, but also `stop_sell`, `closed_to_arrival (CTA)`, `closed_to_departure (CTD)`, `min_stay_arrival`, and `max_stay`.
4. **Fail-Closed on Overbooking Risk:** When PMS shows `0` available rooms or `stop_sell: true` while an OTA still shows bookable rooms, classify as **P0 Overbooking Risk** and prepare an immediate targeted stop-sell/zero-inventory push payload before investigating root cause; in live production systems, require explicit operator confirmation (or a pre-approved automated circuit-breaker policy) before executing the inventory mutation.

## Reference Fixture

See [`fixtures/sample-case.json`](./fixtures/sample-case.json) for a representative PMS vs OTA ARI discrepancy payload.

## Output

Return a structured reconciliation report with:

1. **Severity Verdict** (`P0_overbooking_risk`, `rate_drift`, `restriction_drift`, or `in_sync`).
2. **Per-Night Diff Table** keyed by `(property_id, room_type_id, rate_plan_id, stay_date)` showing PMS vs Channel Manager vs OTA values for inventory, rate, `stop_sell`, `CTA/CTD`, and `min_stay`.
3. **Immediate Mitigation** (exact stop-sell or zero-inventory push payload to review/confirm before live execution if overbooking risk exists) and monotonic sequence/timestamp root-cause checks.
4. **Missing Inputs** that prevent full reconciliation (e.g., missing revision timestamps or channel push logs).
