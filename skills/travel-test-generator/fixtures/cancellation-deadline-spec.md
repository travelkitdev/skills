# Spec: freeCancellationDeadline (fictional)

```ts
function freeCancellationDeadline(input: {
  checkInDate: string; // local calendar date, e.g. "2027-03-29"
  checkInTime: string; // property's standard check-in time, e.g. "15:00"
  propertyTimeZone: string; // IANA zone, e.g. "Europe/Lisbon"
  hoursBefore: number; // e.g. 48
}): string; // ISO 8601 instant with offset
```

- The deadline is `hoursBefore` hours before the property-local check-in moment.
