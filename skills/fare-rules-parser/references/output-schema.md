# Output schema

```jsonc
{
  "components": [
    {
      "component": "1",
      "applies_to": "LHR-JFK outbound | null", // only if the text says
      "changeable": "yes | with_charge | no | unknown",
      "refundable": "yes | with_charge | no | unknown",
      "changes": [
        {
          "window": {
            "anchor": "departure | ticketing | booking | null",
            "from_offset_hours": null, // null = from the earliest point
            "until_offset_hours": -24, // negative = before the anchor; null = no limit stated
          },
          "permitted": true, // false = not permitted; null = unknown
          "charge": {
            "type": "none | fixed | percent | not_permitted | unknown",
            "value": "75.00 | 50 | null",
            "currency": "GBP | null",
            "percent_of": "base_fare | total | fare_ambiguous | null",
            "computed_amount": "… | null", // only with supplied amounts
            "computation": "50% × 420.00 EUR | null",
          },
          "plus_fare_difference": true, // null when the text is silent
          "source_text": "exact quote",
        },
      ],
      "cancellations": [
        /* same shape as changes, plus: */
        { "taxes_refundable": true, "source_text": "…" },
      ],
      "no_show": { "change": "…", "refund": "…", "source_text": "…" }, // or null when silent
      "conditions": [{ "text": "…", "source_text": "…" }],
    },
  ],
  "combination_rule": { "text": "… | null", "source_text": "… | null" }, // null = not stated
  "ambiguities": [{ "issue": "…", "source_text": "…", "interpretations": ["…"] }],
  "requires_confirmation": true,
}
```

Offsets are hours relative to the anchor; negative means before. Days become 24-hour multiples only when the text speaks in days, and the clock (local time at the departure airport or another zone) is an ambiguity unless the text states it.
