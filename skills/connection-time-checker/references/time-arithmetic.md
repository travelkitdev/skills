# Time arithmetic

1. For each airport, identify the IANA time zone (e.g. `Europe/London`, `America/New_York`). The IANA tz database is the reference: <https://www.iana.org/time-zones>.
2. Use the UTC offset valid **at that local date and time**. Daylight-saving rules differ by country and change by law; if you can run code, compute with a tz library; if you cannot, state the offset you assumed and flag it for checking.
3. Convert: UTC = local time - offset. Example: 18:30 at UTC-4 is 22:30 UTC.
4. Flight duration = arrival UTC - departure UTC. Ground time = next departure UTC - previous arrival UTC (at the same airport the offsets usually cancel, unless a daylight-saving change happens during the layover).
5. Sanity checks: a negative or implausible duration means a wrong date, offset or a date-line crossing; re-check, do not adjust silently.

## Worked example (format to follow)

| Leg  | Local departure          | UTC              | Local arrival            | UTC              | Duration |
| ---- | ------------------------ | ---------------- | ------------------------ | ---------------- | -------- |
| XX 1 | 2027-01-10 22:00 (UTC+9) | 2027-01-10 13:00 | 2027-01-10 15:00 (UTC-8) | 2027-01-10 23:00 | 10 h 00  |

Here the arrival's local date equals the departure's although 10 hours pass: an eastbound date-line crossing.

## Daylight saving inside a layover

If clocks change during the layover, the local-time difference is not the real ground time. Convert both ends to UTC.
