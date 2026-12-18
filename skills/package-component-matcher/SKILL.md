---
name: package-component-matcher
description: Decomposes holiday packages into hotel, flight, baggage and transfer components to compare fairly against standalone bookings. Use when comparing tour-operator holiday packages (e.g. TUI, Jet2, TourVisio) against DIY flight + hotel + transfer quotes.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/package-component-matcher"
  version: "0.2.0"
---

# Package component matcher

Decomposes holiday packages into hotel, flight, baggage and transfer components to compare fairly against standalone bookings.

## When to use

- Evaluating tour-operator holiday packages (e.g. TourVisio, TUI, Jet2, SunExpress packages) against DIY flight + hotel + transfer bookings.
- Explaining hidden inclusions like checked luggage, shared vs private transfers, and ATOL/package insolvency protection.

## When not to use

- Comparing standalone hotel-only quotes (use `hotel-offer-equivalence`).

## Fair Package Decomposition Rules

1. **Unpack Every Included Component:** List Hotel (nights + room + board), Flights (direct/charter vs connecting + cabin), Checked Baggage (kg/pieces), Airport Transfers (shared shuttle vs private vs none), and Package Protection/Cancellation terms.
2. **Never Claim Savings With Missing DIY Components:** If a package includes airport transfers or checked baggage and the standalone DIY transfer/baggage cost is **unknown**, you MUST NOT declare a net package advantage or disadvantage — return `cannot_verify_savings` and list the unpriced components.
3. **Charter & Hidden Flight Differences:** Flag departure/arrival time shifts, secondary airports, or non-refundable charter deposit rules that differ from scheduled airlines.
4. **Per-Person vs Total Party Normalization:** Normalize all quotes to **total party cost** (including all adults and children) before comparing.

## Output

Return a normalized package-vs-DIY comparison containing:

1. **Comparison Verdict** (`package_cheaper`, `diy_cheaper`, `equivalent`, or `cannot_verify_savings` when any included package component is unpriced on the DIY side).
2. **Component Breakdown Table** normalized to total party cost across hotel (room + board), flights (routing, airport, charter/scheduled), checked baggage, airport transfers, and insolvency/cancellation protection.
3. **Non-Price Differences** (departure times, secondary airports, deposit/cancellation terms, ATOL/package protection).
4. **Unpriced Components & Verification Steps** required before declaring net savings.
