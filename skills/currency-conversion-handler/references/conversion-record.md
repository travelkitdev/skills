# Conversion record

```jsonc
{
  "original": { "amount": "1234.56", "currency": "EUR" },
  "converted": { "amount": "200456", "currency": "JPY" }, // null when a required input is missing
  "rate": {
    "value": "162.37",
    "equation": "1 EUR = 162.37 JPY",
    "direction_basis": "stated_in_input | assumed | ambiguous",
    "source": "Example Bank feed | null",
    "as_of": "2027-03-12T15:00:00Z | null",
  },
  "unrounded": "200455.5072",
  "minor_units": 0, // ISO 4217 exponent of the target currency
  "rounding_mode": "half_up | half_even | down | up | unspecified",
  "computation": "1234.56 × 162.37 = 200455.5072 → 200456 (half_up, 0 decimals)",
  "warnings": ["…"],
}
```

## Allocation record

```jsonc
{
  "total": { "amount": "100.00", "currency": "EUR" },
  "parts": ["33.34", "33.33", "33.33"],
  "remainder_minor_units": 1,
  "remainder_rule": "first part | caller rule: …",
  "check": "33.34 + 33.33 + 33.33 = 100.00",
}
```

## Minor units

Minor units come from the ISO 4217 list (see <https://www.iso.org/iso-4217-currency-codes.html>). Typical values: most currencies 2, JPY and KRW 0, BHD, KWD, JOD, OMR and TND 3. Treat this short list as examples only; verify against the current list for anything else.
