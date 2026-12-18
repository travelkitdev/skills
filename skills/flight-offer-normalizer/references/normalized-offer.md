# Normalized offer shape

```jsonc
{
  "supplier": "supplier-a",
  "supplier_offer_id": "…",
  "retrieved_at": "2027-04-20T10:00:00Z | null",
  "expires_at": "2027-04-20T10:30:00Z | null",
  "passengers": [{ "type": "adult | child | infant | unknown", "count": 1 }],
  "slices": [
    {
      "origin": "LHR",
      "destination": "JFK",
      "duration_minutes": 470, // computed from instants; null if any instant is null
      "declared_duration_minutes": 480, // as given by the supplier, or null
      "segments": [
        {
          "marketing_carrier": "X1",
          "marketing_flight_number": "100",
          "operating_carrier": "X1 | null",
          "codeshare": false, // true when operating ≠ marketing; null when operating is unknown
          "origin": { "airport": "LHR", "terminal": "5 | null" },
          "destination": { "airport": "JFK", "terminal": "null" },
          "departure_local": "2027-05-03T11:00:00",
          "departure_instant": "2027-05-03T11:00:00+01:00 | null",
          "arrival_local": "2027-05-03T13:50:00",
          "arrival_instant": "2027-05-03T13:50:00-04:00 | null",
          "time_basis": "offset_in_payload | iana_zone_in_payload | caller_airport_reference | unknown",
          "duration_minutes": 470, // null when either instant is null
          "cabin": "economy | premium_economy | business | first | null",
          "fare_brand": "… | null",
          "baggage": {
            "checked": { "pieces": 1, "weight_kg": null, "source_field": "baggage" }, // or null = unknown
            "carry_on": null,
          },
        },
      ],
      "connections": [
        {
          "airport": "FRA",
          "minutes": 45, // from instants, or local-clock difference (see basis)
          "basis": "instants | local_clock_same_airport_assumed_no_clock_change | unknown",
          "airport_change": false,
          "terminal_change": true, // null when a terminal is unknown
        },
      ],
    },
  ],
  "price": {
    "currency": "GBP",
    "total": "689.40",
    "base": "… | null",
    "taxes": "… | null",
    "per_passenger": [{ "type": "adult", "total": "689.40", "base": null, "taxes": null }],
    "computation": "1 × 689.40 = 689.40 GBP | null",
    "source_fields": ["total_amount"],
  },
  "warnings": [{ "field": "…", "issue": "…", "impact": "…" }],
}
```

Durations are whole minutes. A computed duration is never replaced by a declared one; a mismatch is a warning.
