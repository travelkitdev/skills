---
name: gtfs-realtime-reconciler
description: Reconciles static GTFS schedules with live GTFS-RT TripUpdates and ServiceAlerts, handling post-24:00 service-day times and cancellations. Use when building transit departure boards, live journey planners, or debugging GTFS-RT delay propagation and post-midnight trips.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/gtfs-realtime-reconciler"
  version: "0.2.1"
---

# GTFS & GTFS-RT reconciler

Reconciles static GTFS schedules with live GTFS-RT TripUpdates and ServiceAlerts, handling >24:00 service-day times and cancellations.

## When to use

- Building public transport departure boards, live journey planners, or transit MCP servers backed by GTFS + GTFS-RT feeds.

## When not to use

- Flight schedule/delay normalization (use `flight-offer-normalizer` or `travel-disruption`).

## GTFS / GTFS-RT Reconciliation Invariants

1. **Service-Day Arithmetic (>24:00:00 Times):** GTFS expresses post-midnight trips belonging to the previous service day as `24:00:00+` (e.g., `25:10:00` on service date `2027-06-15` = **`2027-06-16 01:10:00`** in the agency's local timezone, while its `service_date` remains `2027-06-15`!).
2. **DST-Safe Noon Anchor:** Per the GTFS specification, anchor each service day at **local noon minus 12 hours** (not midnight) so Daylight Saving Time spring-forward/fall-back transitions do not shift `HH:MM:SS` offsets by 1 hour.
3. **Schedule Relationship Precedence:**
   - `CANCELED` (trip or `SKIPPED` stop): never display as an active departure; explicitly surface cancellation.
   - `DUPLICATED`: extra run copying an **existing static `trip_id` template** in `trips.txt` at a different start date/time (must reference a static trip).
   - `NEW` (replacing deprecated `ADDED`): brand-new ad-hoc trip with no blueprint in static `trips.txt`; render even when absent from static data (continue accepting legacy `ADDED` in older feeds).
   - Propagate upstream stop delays forward along subsequent stops unless a later `StopTimeUpdate` overrides them.
4. **Calendar Exceptions First:** Apply `calendar_dates.txt` (`exception_type=1` added, `2` removed) over `calendar.txt` before matching trips.

## Reference Fixture

See [`fixtures/sample-case.json`](./fixtures/sample-case.json) for a representative static GTFS + GTFS-RT TripUpdate reconciliation scenario.

## Output

Return a GTFS reconciliation summary containing:

1. **Resolved Service-Day Timestamps** converting GTFS `HH:MM:SS` (`>=24:00:00` included) via the local-noon-minus-12h DST-safe anchor into exact ISO-8601 local wall times.
2. **Effective Trip & Stop Table** showing `trip_id`, `service_date`, `schedule_relationship` (`SCHEDULED`, `CANCELED`, `DUPLICATED`, `NEW`, legacy `ADDED`, `SKIPPED`), scheduled vs live arrival/departure times, and propagated delay deltas.
3. **Active ServiceAlerts & Calendar Exceptions** applied from `calendar_dates.txt` and GTFS-RT alerts.
4. **Missing Feed Fields & Next Checks** (e.g., feed staleness timestamp or unmatched `stop_sequence`).
