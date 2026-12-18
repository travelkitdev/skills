---
name: hotel-mapping
description: Decides whether hotel records from different suppliers are the same physical property, using IDs, normalized name, address, coordinates, phone and website, and returns match / no_match / needs_review with evidence. Use when deduplicating or cross-referencing hotel inventory. Never merges on name similarity alone.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/hotel-mapping"
  version: "0.1.0"
---

# Hotel mapping

Compare candidate property records and decide, with evidence, whether they describe the same physical hotel. A false merge is worse than a missed one: it shows a guest the wrong hotel's prices and reviews. So when the signals disagree, the answer is `needs_review`.

## When to use

- Mapping supplier hotel IDs to a canonical property ID.
- Deduplicating a hotel catalog, or reviewing an automated matcher's output.

## When not to use

- Matching room types within a property. Use the `room-mapping` skill.
- You need data you don't have, such as live coordinates or a phone number. Don't look values up from memory; report them as missing.

## Signals and how to weigh them

See [the signal guide](references/signals.md) for normalization details. In short:

| Signal                                                          | Strength                               | Notes                                                                                                |
| --------------------------------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Shared external ID (same chain code, same official registry ID) | Strong                                 | Only if both records carry the same ID type                                                          |
| Distance between coordinates                                    | Strong when small, decisive when large | Compute haversine. Kilometres apart is a strong _no_. Missing coordinates = no evidence, not "close" |
| Normalized street address + postcode                            | Strong                                 | Normalize abbreviations, diacritics and number formats                                               |
| Phone (E.164-normalized) / website domain                       | Medium                                 | Chains may share a central phone or domain                                                           |
| Normalized name                                                 | Weak alone                             | Brand siblings share names. Translations differ ("Hotel Atlântico" vs "Atlantico Hotel")             |
| Star rating, room count                                         | Weak                                   | Supplier data often disagrees                                                                        |

## Workflow

1. Normalize each field (casefold, strip diacritics and legal/brand noise words, normalize the street-type abbreviations and phone numbers).
2. Compute pairwise evidence: distance in metres, address match, phone/domain match, name similarity, and any **qualifiers** that distinguish brand siblings (Airport, Downtown, City Centre, Beach, a district name).
3. Decide:
   - `match`: strong location agreement (≤ ~150 m, or the same normalized address) **plus** at least one more independent signal, and no contradicting qualifier.
   - `no_match`: decisive contradiction, such as a large distance, a different city or postcode, or a sibling qualifier.
   - `needs_review`: anything else, including missing coordinates or a conflict between strong signals.
4. Report the decision with a confidence and the evidence list, including what was **missing**.

Thresholds are starting points, not universal truths. Dense city centres and resort complexes need tighter or looser values. State the thresholds you used.

## Output

```json
{
  "pair": ["a-id", "b-id"],
  "decision": "match | no_match | needs_review",
  "confidence": 0.0,
  "evidence": [{ "signal": "distance_m", "value": 38, "effect": "supports" }],
  "missing": ["b.coordinates"],
  "notes": "…"
}
```
