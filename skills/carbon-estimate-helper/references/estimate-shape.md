# Estimate shape

```jsonc
{
  "factor_set": {
    "publisher": "…",
    "version": "<as given> | null",
    "unit": "kg CO2e per passenger-km",
    "scope": "CO2 | CO2e",
    "non_co2_effects": "included | excluded | not_stated",
  },
  "legs": [
    {
      "leg": "<leg id>",
      "mode": "flight | rail | hotel | car | …",
      "inputs": {
        "distance_km": "<as given>",
        "distance_source": "…",
        "passengers": "<as given>",
        "nights": null,
        "cabin": "<as given> | null",
      },
      "band": "<band name from the methodology> | null", // per the methodology's band rule
      "factor": {
        "value": "<factor from the supplied set>",
        "unit": "kg CO2e per passenger-km",
        "row": "<path to the factor in the supplied set>",
      }, // null = no factor fits
      "computation": "<distance> × <uplift, only if the methodology has one> × <factor> × <passengers> = <value> kg CO2e",
      "estimate": { "value": "<computed>", "unit": "kg CO2e" }, // null when unknown
      "status": "computed | unknown",
      "reason": "… | null",
    },
  ],
  "total": {
    "value": "…",
    "unit": "kg CO2e",
    "completeness": "complete | partial",
    "missing": ["…"],
  },
  "uncertainty": "as stated by the methodology | not quantified by the source; drivers: …",
  "warnings": ["factor set year differs from travel year", "…"],
}
```

Every `<…>` is filled from the caller's inputs; this shape contains no real factors, uplifts or distances, and none may be quoted as examples. Values are decimal strings. Round once, at the end, and state the precision.
