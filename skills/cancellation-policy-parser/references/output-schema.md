# Output schema

```jsonc
{
  "refundability": "refundable | partially_refundable | non_refundable | unknown",
  "timezone": {
    "value": "Europe/Lisbon | null", // IANA zone used for absolute times
    "basis": "stated_in_text | provided_context | unknown",
  },
  "penalties": [
    {
      "window": {
        "from": { "relative_to": "booking | check_in", "offset_hours": -720 }, // null = from booking
        "until": { "relative_to": "check_in", "offset_hours": -336 }, // null = until check-in
        "from_absolute": "2027-02-12T00:00:00+00:00 | null",
        "until_absolute": "… | null",
      },
      "charge": {
        "type": "none | percent | nights | fixed | full_stay",
        "value": "50 | 1 | 120.00 | null",
        "currency": "EUR | null", // only for fixed amounts or computed money
        "computed_amount": "320.00 | null", // only when booking context makes it computable
        "computation": "50% × 640.00 EUR | null",
      },
      "source_text": "exact quote",
    },
  ],
  "no_show": { "charge": {/* same shape as above */}, "source_text": "…" }, // or null
  "conditions": [{ "text": "…", "source_text": "…" }],
  "ambiguities": [{ "issue": "…", "source_text": "…", "interpretation_shown": "… | null" }],
  "requires_confirmation": true,
}
```

Offsets are hours relative to the anchor; negative means before. Days count as 24-hour multiples **only** when the text speaks in days. If the text doesn't fix the time of day, record that as an ambiguity.
