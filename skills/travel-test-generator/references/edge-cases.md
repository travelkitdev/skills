# Travel edge-case catalogue

## Money

- Currencies with 0 decimals (JPY, KRW) and 3 decimals (KWD, BHD, OMR); rounding of per-night sums.
- Decimal precision traps: 0.1 + 0.2; summing many nightly rates; percentage of a total.
- Mixed currencies in one total → must error, not add.
- Zero, negative (discount/credit) and very large amounts.

## Dates and time zones

- Stay across month end, year end and a leap day (2028-02-29).
- Check-in date vs instant: a property west of UTC must not shift a day.
- Cancellation deadlines across DST transitions (e.g. EU last Sunday of March/October; US second Sunday of March / first Sunday of November).
- "48 hours before check-in" when the window contains a DST change (47 or 49 wall-clock hours).
- Flights crossing the International Date Line (arrival "before" departure in local time); overnight arrivals (+1 day).
- Same-day turnarounds; zero-night stays (invalid).

## Occupancy

- Child ages exactly at supplier cut-offs (supplied as test parameters).
- More guests than max occupancy; multi-room bookings with uneven splits.

## Suppliers and flows

- Empty results; one supplier failing or timing out while others succeed (partial results).
- Rate limit (429) with Retry-After.
- Price or availability changing between search and booking (re-quote required).
- Duplicate booking request (idempotency key) → exactly one booking.
- Unicode and long names (diacritics, CJK, apostrophes) in guest and property fields.
