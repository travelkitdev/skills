# Normalized rate shape

```jsonc
{
  "supplier": "supplier-a",
  "supplier_rate_id": "…",
  "price_retrieved_at": "2027-01-10T09:30:00Z | null",
  "currency": "EUR",
  "nights": 3,
  "occupancy": { "adults": 2, "children_ages": [] },
  "board": "room_only | breakfast | half_board | full_board | all_inclusive | unknown",
  "tax_status": "included | excluded | partially_included | unknown",
  "price": {
    "base_total": "375.50",
    "taxes_and_fees_at_booking": [{ "name": "…", "amount": "…", "included_in_base": false }],
    "total_due_at_booking": "375.50 | null",
    "payable_at_property": [
      {
        "name": "City tax",
        "amount": "14.00",
        "currency": "USD",
        "computation": "3.50 × 2 persons × 2 nights",
      },
    ],
    "total_stay_cost": "… | null",
    "total_stay_cost_known": true,
  },
  "refundable": "true | false | null",
  "source_fields": ["rooms[0].nightly[*].price", "…"],
  "warnings": ["…"],
}
```

`total_stay_cost` = `total_due_at_booking` + `payable_at_property`, computed only when everything is known and in the same currency. Otherwise it is `null` and a warning explains why.
