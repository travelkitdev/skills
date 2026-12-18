# Travel eSIM selection rules

Domain rules and checklist for evaluating travel eSIM packages from a supplied catalog.

## 1. Local vs regional vs global comparison criteria

| Factor          | Local eSIM                                                  | Regional eSIM                                                                                                           | Global eSIM                                                                  |
| --------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Best fit        | Single-country stays, high data needs                       | Multi-country trips within one region (e.g. EU + CH + UK)                                                               | Multi-continent itineraries or frequent cross-region layovers                |
| Pricing pattern | Usually lowest cost per GB per country                      | Moderate cost; avoids swapping/installing multiple profiles                                                             | Highest cost per GB; widest convenience                                      |
| Failure mode    | Needs separate install + separate validity clock per border | "Europe" or "Asia" labels often omit non-EU or specific countries (e.g. Switzerland, Turkey, Bosnia, Montenegro, Japan) | Some global tiers exclude specific high-cost destinations or throttle faster |

## 2. Usage profile estimation guide (when user gives habits, not GB)

Use only as a labelled planning estimate when the traveller has not stated an exact GB target:

| Profile             | Typical daily usage | Common activities                                                                |
| ------------------- | ------------------- | -------------------------------------------------------------------------------- |
| Light               | ~0.3–0.5 GB/day     | Maps, ride-hailing, messaging, boarding passes, light browsing                   |
| Moderate            | ~0.8–1.5 GB/day     | Navigation + photo uploads, social media, audio streaming, occasional work email |
| Heavy / Remote work | ~2.0–4.0+ GB/day    | Video calls (Zoom/Meet), laptop tethering/hotspot, cloud file sync               |

Always label estimates clearly and check `hotspot_allowed` and `daily_high_speed_gb` (FUP throttle) in the supplied catalog for heavy/remote-work profiles.

## 3. Validity clock triggers

| `validity_starts_on` value | Safe installation timing                                                                                                     | Risk if mishandled                                                                                                                |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `first_network_connect`    | Install on reliable home Wi-Fi 24–48 h before departure, keep eSIM line toggled **off** (or Data Roaming off) until landing. | Installing at the airport without Wi-Fi fails; accidental activation in a covered transit/home country can start the clock early. |
| `qr_install`               | Install only on the day of departure (just before boarding on reliable Wi-Fi) so validity days are not burned at home.       | Installing a week early burns 7 days of validity before the trip even starts.                                                     |
| `purchase`                 | Purchase only immediately before departure unless the provider specifies a separate activation date.                         | Early purchase silently consumes validity days.                                                                                   |

## 4. Device compatibility & carrier-lock checklist

1. **Carrier-unlocked check**: Carrier-locked phones (common on US/Canadian/Japanese installment plans) reject third-party travel eSIMs even when the hardware supports eSIM.
   - iOS: _Settings → General → About → Carrier Lock_ must show **No SIM restrictions**.
   - Android: Check carrier unlock status or dial/settings menu per manufacturer; confirm with home carrier if financed.
2. **Hardware eSIM support & regional variants**:
   - Most flagship phones since iPhone XS / Pixel 4 / Galaxy S20 support eSIM, **except** certain regional SKUs (e.g. mainland China / Hong Kong dual-physical-SIM iPhone models without eSIM; check EID in _Settings → About_).
3. **Dual-SIM settings on arrival**:
   - Set **Mobile/Cellular Data** to the travel eSIM.
   - Turn **Data Roaming ON** for the travel eSIM (required by most travel eSIM roaming profiles) and **Data Roaming OFF** on the primary home SIM.
   - Turn **Allow Cellular Data Switching OFF** so the phone never silently falls back to expensive home-carrier roaming.
   - Configure **APN** only if specified in the catalog row.

## 5. Voice, SMS and 2FA limitations

- Most travel eSIMs are **data-only** (`voice_sms: false`) and provide no local phone number.
- Calling local restaurants, airlines or emergency/roadside lines requires VoIP/calling credit or the primary SIM.
- **Banking SMS 2FA**: Receiving inbound SMS on the primary SIM is often free on many carriers, **but verify with the home carrier first** (some carriers trigger a flat daily roaming pass on any cellular activity or outgoing SMS/answered call). Recommend switching critical accounts to authenticator-app TOTP or passkeys before departure.
