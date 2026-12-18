# ACRISS / SIPP matrix and normalization schema

Standard 4-character ACRISS (Association of Car Rental Industry Systems Standards) matrix reference. Always check supplier-specific extensions when encountering letters outside the core table.

## 1. Position 1 — Category

| Code | Category           | Code | Category       |
| ---- | ------------------ | ---- | -------------- |
| `M`  | Mini               | `F`  | Fullsize       |
| `N`  | Mini Elite         | `G`  | Fullsize Elite |
| `E`  | Economy            | `P`  | Premium        |
| `H`  | Economy Elite      | `U`  | Premium Elite  |
| `C`  | Compact            | `L`  | Luxury         |
| `D`  | Compact Elite      | `W`  | Luxury Elite   |
| `I`  | Intermediate       | `O`  | Oversize       |
| `J`  | Intermediate Elite | `X`  | Special        |
| `S`  | Standard           | `R`  | Standard Elite |

## 2. Position 2 — Type / Body style

| Code | Type                 | Code | Type                                  |
| ---- | -------------------- | ---- | ------------------------------------- |
| `B`  | 2–3 Door             | `J`  | Open Air All Terrain                  |
| `C`  | 2/4 Door             | `K`  | Commercial Van/Truck                  |
| `D`  | 4–5 Door             | `L`  | Limousine / Sedan                     |
| `W`  | Wagon / Estate       | `P`  | Pick up (Single/Extended Cab, 2-Door) |
| `V`  | Passenger Van        | `Q`  | Pick up (Double Cab, 4-Door)          |
| `F`  | SUV                  | `T`  | Convertible                           |
| `G`  | Crossover            | `E`  | Coupe                                 |
| `S`  | Sport                | `M`  | Monospace / MPV                       |
| `H`  | Motor Home           | `Y`  | 2-Wheel Vehicle                       |
| `N`  | Roadster             | `X`  | Special                               |
| `R`  | Recreational Vehicle | `Z`  | Special Offer Car                     |

## 3. Position 3 — Transmission & Drive

| Code | Transmission | Drive             |
| ---- | ------------ | ----------------- |
| `M`  | Manual       | Unspecified Drive |
| `N`  | Manual       | 4WD               |
| `C`  | Manual       | AWD               |
| `A`  | Automatic    | Unspecified Drive |
| `B`  | Automatic    | 4WD               |
| `D`  | Automatic    | AWD               |

## 4. Position 4 — Fuel / Powertrain & Air Conditioning

| Code | Fuel / Powertrain              | Air Conditioning |
| ---- | ------------------------------ | ---------------- |
| `R`  | Unspecified Fuel / Power       | Yes (A/C)        |
| `N`  | Unspecified Fuel / Power       | No               |
| `D`  | Diesel                         | Yes              |
| `Q`  | Diesel                         | No               |
| `H`  | Hybrid                         | Yes              |
| `I`  | Hybrid Plug-in (PHEV)          | Yes              |
| `E`  | Electric (standard range)      | Yes              |
| `C`  | Electric Plus (extended range) | Yes              |
| `V`  | Petrol / Gasoline              | Yes              |
| `Z`  | Petrol / Gasoline              | No               |
| `L`  | LPG / Compressed Gas           | Yes              |
| `S`  | LPG / Compressed Gas           | No               |
| `A`  | Hydrogen                       | Yes              |
| `B`  | Hydrogen                       | No               |
| `M`  | Multi Fuel / Power             | Yes              |
| `F`  | Multi Fuel / Power             | No               |
| `U`  | Ethanol                        | Yes              |
| `X`  | Ethanol                        | No               |

## 5. Canonical normalized output shape

```jsonc
{
  "quote_id": "string",
  "supplier": "string",
  "raw_acriss": "CDMR",
  "code_status": "valid | non_standard | missing",
  "decoded": {
    "category": "Compact | null",
    "body_type": "4-5 Door | null",
    "transmission": "manual | automatic | null",
    "drive": "unspecified | 4wd | awd | null",
    "powertrain": "unspecified | petrol | diesel | hybrid | phev | electric | electric_plus | other | null",
    "air_conditioning": true,
  },
  "pickup_location_type": "in_terminal | shuttle | meet_and_greet | downtown | unknown",
  "mileage": {
    "policy": "unlimited | limited | unknown",
    "included_km": null,
    "overage_per_km": null,
  },
  "fuel_policy": "full_to_full | same_to_same | full_to_empty_prepaid | ev_return_pct | unknown",
  "protection": {
    "cdw_included": true,
    "tp_included": true,
    "damage_excess": { "amount": "1200.00", "currency": "EUR" },
    "zero_excess_type": "none | supplier_native | broker_reimbursement | unknown",
    "security_deposit": { "amount": "1500.00", "currency": "EUR" },
  },
  "pricing": {
    "currency": "EUR",
    "prepaid_amount": "189.00",
    "pay_at_counter_mandatory": "42.00",
    "total_mandatory_cost": "231.00",
  },
  "flags": [
    "transmission_mismatch",
    "powertrain_mismatch",
    "limited_mileage",
    "full_to_empty_fuel_policy",
    "broker_excess_reimbursement_not_zero_deposit",
    "excess_unknown",
    "deposit_unknown",
  ],
  "needs_review": false,
}
```
