# Spec: segmentDuration (fictional)

```ts
function segmentDuration(seg: {
  departureLocal: string;
  departureTimeZone: string; // "2027-06-10T22:30", "Asia/Tokyo"
  arrivalLocal: string;
  arrivalTimeZone: string; // "2027-06-10T10:15", "Pacific/Honolulu"
}): { minutes: number };
```

- Returns the elapsed flight time in minutes. Must be positive.
