---
name: octo-standard-integrator
description: Guides engineering teams implementing the OCTO open standard for tours and activities (capabilities, holds, bookings, pickups and webhooks). Use when integrating an OCTO-compliant activity operator/reseller API (Ventrata, Rezdy, Bokun, Peek) or exposing tours over OCTO.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/octo-standard-integrator"
  version: "0.2.0"
---

# OCTO standard integrator

Guides engineering teams implementing the OCTO open standard for tours and activities (capabilities, holds, bookings, pickups and webhooks).

## When to use

- Building a reseller integration against OCTO-compliant tour/activity systems (Ventrata, Rezdy, Bokun, Peek).
- Exposing an operator's tours via an OCTO-compliant API.

## When not to use

- Integrating proprietary non-OCTO hotel or airline APIs (use `ndc-offer-order-designer` or `hospitality-pms-integrator`).

## OCTO Core & Capability Implementation Rules

1. **Explicit Capability Negotiation:** Core OCTO (`docs.octo.travel`) intentionally omits pricing, rich content and hotel pickups; pass supported capability IDs in the `Octo-Capabilities` HTTP header (e.g., `octo/pricing, octo/pickups, octo/content`). Note that `GET /capabilities` is a vendor-specific discovery extension (e.g., Ventrata) and is **not** a core OCTO endpoint — do not require calling `GET /capabilities` against core OCTO servers; determine supported capabilities from supplier onboarding docs or call `GET /capabilities` only when the supplier explicitly implements that vendor extension.
2. **Two-Step Hold → Confirm Lifecycle:**
   - Call `POST /bookings` with `expirationMinutes` to place a temporary inventory hold (`status: ON_HOLD`).
   - Collect payment and traveler details, then call `POST /bookings/{uuid}/confirm` **before** `utcExpiresAt`. Never treat an `ON_HOLD` booking as confirmed.
3. **Time-Zone & Cutoff Accuracy:** Availability slots carry `localDateTimeStart` with explicit offset and `utcCutoffAt`. Reject expired slots before calling `POST /bookings`.
4. **Test Against `octomock` First:** Validate full happy-path, sold-out, expired-hold and cancellation flows against the official `octomock` server before connecting production suppliers.

## Reference Fixture

See [`fixtures/sample-case.json`](./fixtures/sample-case.json) for a representative OCTO capability and booking-flow specification input.

## Output

Return an OCTO implementation checklist and review containing:

1. **Capability Negotiation Plan** listing required `Octo-Capabilities` header values (`octo/pricing`, `octo/content`, `octo/pickups`, etc.) agreed with the supplier (noting that `GET /capabilities` is an optional vendor-specific discovery extension such as Ventrata's, not a core OCTO endpoint).
2. **Booking State Machine & API Sequence** covering availability cutoff validation (`localDateTimeStart`, `utcCutoffAt`), `POST /bookings` (`ON_HOLD` + `expirationMinutes`), and `POST /bookings/{uuid}/confirm` before `utcExpiresAt`.
3. **Edge-Case & `octomock` Test Plan** (sold-out slots, expired holds, cancellation windows, webhook idempotency).
4. **Missing Supplier Details** (unsupported optional capabilities, pickup zones, or tax/pricing rules).
