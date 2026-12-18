---
name: coastal-forecast-brief
description: Summarizes coastal holiday conditions (wave height, sea temperature, wind, UV and tides) with strict safety boundaries against offshore extrapolation. Use when turning marine or weather API payloads into beach, ferry, or coastal excursion briefs.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/coastal-forecast-brief"
  version: "0.2.0"
---

# Coastal & marine forecast brief

Summarizes coastal holiday conditions (wave height, sea temperature, wind, UV and tides) with strict safety boundaries against offshore extrapolation.

## When to use

- Generating beach holiday, resort, ferry, or coastal excursion weather briefs from Stormglass, Open-Meteo Marine, or meteorological APIs.

## When not to use

- Aviation METAR/TAF disruption analysis (use `api:noaa-aviation-weather-api` and `travel-disruption`).
- Forecasting without supplied marine API data (never invent wave heights or sea temperatures from memory).

## Coastal Forecast & Safety Guardrails

1. **Never Infer Swimming Safety From Offshore Data:** Offshore buoy or coarse marine-model grid readings (e.g., 0.4m swell 10 km offshore) **cannot** guarantee safe beach swimming — local rip currents, shorebreak, jellyfish, or municipal red-flag warnings are invisible to offshore models. Always direct travelers to on-site lifeguard flags and local coastguard advisories.
2. **State Coordinates, Local Time & Data Timestamp:** Marine conditions change rapidly with afternoon thermal winds (e.g., Aegean Meltemi). Always specify the exact point coordinates, local timezone, and forecast generation timestamp.
3. **Morning vs Afternoon Split:** Separate calm morning windows from windy afternoon gusts so beach/boat travelers can plan departures accurately.
4. **No Fabricated Readings:** If sea temperature, wave period, or tide data is missing from the supplied feed, mark it `not provided` rather than estimating from seasonal averages unless explicitly labeled as historical climate context.

## Output

Return a concise coastal brief structured into:

1. **Location & Metadata** (exact coordinates, local timezone, forecast generation timestamp, and feed source).
2. **Morning vs Afternoon Conditions Table** (wave height/period, sea temperature, wind speed/gusts/direction, UV index, tide times — explicitly marking any absent metric `not provided`).
3. **Activity Planning Notes** (calmest windows for ferries/boats vs windy afternoon periods).
4. **Safety Boundary Notice** reminding travelers that offshore model grids cannot confirm beach swimming safety and to verify on-site lifeguard flags and local coastguard advisories.
