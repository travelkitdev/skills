---
name: travel-schema-designer
description: Designs and reviews data schemas (JSON Schema, TypeScript, SQL) for travel entities — Hotel, Room, Rate, Offer, Booking, CancellationPolicy, flight itineraries — applying money, time-zone, occupancy, provenance and unknown-value rules that generic schema design misses. Use when creating or reviewing travel data models or API contracts.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/travel-schema-designer"
  version: "0.1.0"
---

# Travel schema designer

Design travel data models that keep correct the things that make travel software fail in production: money, local dates versus instants, occupancy, and what is _unknown_ as opposed to _false_. Apply [the checklist](references/checklist.md) to every schema you design or review.

## When to use

- Designing a new schema or API contract for travel entities.
- Reviewing an existing schema or a pull request that changes one.

## When not to use

- You need a provider's actual field list. Read the provider's API documentation; don't reconstruct it from memory.

## Core rules

1. **Money:** an amount as a decimal string, or as integer minor units with an explicit exponent, plus an ISO 4217 currency. Never binary floating point. Every amount carries its currency. A total never silently mixes currencies.
2. **Dates vs instants:**
   - Check-in and check-out are **local calendar dates** with no time zone (`2027-03-14`).
   - Deadlines, offer expiry and retrieval times are **instants** with an offset (`2027-03-12T18:00:00+00:00`), and their source time zone is recorded where it matters (an IANA name such as `Europe/Lisbon`).
   - Flight times are **local times with an offset**, plus the airport's IANA zone.
3. **Unknown ≠ false.** Booleans such as `refundable` or `breakfast_included` are tri-state (`true | false | null`). Never default an unknown to `false`.
4. **Occupancy:** adults plus **child ages**, not a child count. Age cut-offs are supplier-specific, so the schema stores ages and lets the rules engine decide.
5. **Price breakdown:**
   - base
   - taxes and fees, each marked included / at booking / payable at the property
   - total due now
   - total stay cost (nullable)
6. **Provenance:** every supplier-derived object carries `supplier`, `supplier_ref`, `retrieved_at` and, for offers, `expires_at`.
7. **Identity:** supplier IDs are namespaced (`{supplier, id}`). Canonical IDs are separate. A mapping table links them.
8. **Booking safety:** an idempotency key on booking creation, an explicit `status` state machine, and amounts captured at the moment of booking. Never "current price".
9. **Versioning:** a schema `$id` with a version. Additive changes are minor; removing or renaming a field is a new major version.

## Workflow

- **Designing:** list the entities, then write the schema, then annotate how each rule above is satisfied, then list any open questions (e.g. which suppliers provide which fields).
- **Reviewing:** go through the checklist and report each finding with a severity, the affected field, a concrete failure scenario, and the fix.

## Output

The schema (in the requested format), followed by a "Decisions" list mapping each core rule to the fields that satisfy it, and then any open questions. For reviews: a findings table followed by a corrected schema.
