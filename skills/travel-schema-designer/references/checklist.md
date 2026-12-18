# Travel schema checklist

| #   | Check                                                         | Typical failure                                           |
| --- | ------------------------------------------------------------- | --------------------------------------------------------- |
| 1   | Money is not a float; every amount has a currency             | 0.1 + 0.2 rounding errors in totals; EUR added to USD     |
| 2   | Currency exponent respected (JPY 0, KWD/BHD 3)                | ¥1200 stored as 12.00                                     |
| 3   | Check-in/out are dates, not datetimes in UTC                  | Stay shifts a day for properties west of UTC              |
| 4   | Deadlines are instants with an offset and a known source zone | "Free cancellation until 18:00" shown in the guest's zone |
| 5   | Tri-state booleans for facts suppliers may omit               | Unknown refundability shown as "Non-refundable"           |
| 6   | Occupancy stores child ages                                   | A 12-year-old priced as an infant                         |
| 7   | Taxes/fees classified (included / at booking / at property)   | "Total" excludes the city tax paid at the hotel           |
| 8   | Provenance + expiry on offers                                 | A stale price booked hours later                          |
| 9   | Namespaced supplier IDs                                       | ID collisions across suppliers                            |
| 10  | Booking idempotency + status state machine                    | A double charge on retry                                  |
| 11  | Schema versioned                                              | Breaking change shipped silently                          |
