# Matching rules and output shape

## Code systems

| Input     | Code system                                                              | Match against                                            |
| --------- | ------------------------------------------------------------------------ | -------------------------------------------------------- |
| 3 letters | IATA location code (airports; IATA also assigns city/metropolitan codes) | the dataset's IATA column; a supplied city/metro table   |
| 4 letters | ICAO location indicator                                                  | the dataset's ICAO column (or its documented equivalent) |
| other     | free text                                                                | name, municipality, keywords                             |

Notes for the OurAirports `airports.csv` export (data dictionary at https://ourairports.com/help/data-dictionary.html, checked 2026-12-05):

- `iata_code` is "the three-letter IATA code for the airport (if it has one)"; `icao_code` is "the four-letter ICAO code for the airport (if it has one)".
- `ident` is the identifier used in OurAirports URLs; it is the ICAO code if available, otherwise another code. Do not match IATA inputs against `ident`.
- `gps_code` is not guaranteed to be globally unique.
- `type` values include `large_airport`, `medium_airport`, `small_airport`, `heliport`, `seaplane_base`, `balloonport` and `closed_airport`.
- `scheduled_service` is `yes` if the airport currently has scheduled airline service, `no` otherwise.
- `municipality` is the primary municipality served, not necessarily where the airport is.
- The export has no city/metropolitan codes; those need a separate table.

For any other dataset, read its documentation for the same facts before matching.

## Output shape

```jsonc
[
  {
    "input": "EGKK",
    "input_kind": "iata | icao | free_text",
    "result": "matched | ambiguous | unresolved | needs_review | city_group",
    "matches": [
      {
        "name": "London Gatwick Airport",
        "iata": "LGW | null",
        "icao": "EGKK | null",
        "country": "GB",
        "region": "GB-ENG | null",
        "municipality": "London | null",
        "type": "large_airport",
        "scheduled_service": "yes | no | null",
        "row": "dataset row id or line number",
      },
    ],
    "flags": [
      "closed_airport",
      "no_scheduled_service",
      "duplicate_code",
      "non_airport_type",
      "possible_city_code",
    ],
    "question": "Which Portland do you mean: … or …? | null",
    "note": "… | null",
  },
]
```

Every field comes from the dataset row; `null` when the row does not have it.
