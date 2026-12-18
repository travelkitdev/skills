---
name: room-mapping
description: Maps supplier room names within one hotel to canonical room types by extracting attributes (room class, bed setup, occupancy, view, accessibility, smoking) and grouping only truly equivalent rooms. Use when comparing room offers across suppliers for the same property. Separates rate-plan terms (breakfast, refundability) from room attributes and never merges rooms with conflicting attributes.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/room-mapping"
  version: "0.1.0"
---

# Room mapping

Group supplier room offers for **one property** into canonical room types. A guest who books a "Deluxe Twin" and gets a double bed, or books an accessible room and gets a standard one, has been harmed. So grouping is conservative, and every decision is explained.

## When to use

- Several suppliers sell the same hotel and you need "same room, different price" comparisons.
- Building or reviewing a canonical room catalogue for a property.

## When not to use

- Deciding whether two _hotels_ are the same. Use the `hotel-mapping` skill.
- The only input is a room name and the attributes matter for a booking decision. Return the extraction, mark the unknowns, and don't present a guess as fact.

## Workflow

1. **Split the name into room attributes and rate-plan terms.** Breakfast, half board, refundable, non-refundable, member rate, "pay at hotel" and package terms belong to the **rate**, not the room. Move them to `rate_terms` and exclude them from grouping.
2. **Expand abbreviations** using [the abbreviation list](references/abbreviations.md) (DLX, SUP, STD, DBL, TWN, SV, OV, …). If an abbreviation is ambiguous, record that.
3. **Extract attributes** into the schema below. Anything not stated is `null` (unknown), never a default.
4. **Group** two rooms only when every _grouping attribute_ is equal, or when one side is unknown **and** you mark the group `needs_review`. Grouping attributes are class, bed configuration, view and accessibility.
5. **Report** the groups, the rooms you couldn't map, and every equivalence judgement you made (e.g. "sea view" ≈ "ocean view").

## Hard rules

- Twin (two beds) ≠ double (one bed). A king or queen bed is a one-bed configuration, compatible with "double" but more specific. Group it only with a note, or keep it separate.
- An accessible room is never grouped with a non-accessible one.
- Smoking and non-smoking rooms are never grouped.
- Different room classes (Standard / Superior / Deluxe / Suite) are not grouped just because the bed and view match.
- Never invent a size, a maximum occupancy or a view from the room class.

## Output

```json
{
  "rooms": [
    {
      "supplier": "…",
      "supplier_room_name": "…",
      "attributes": {
        "class": "deluxe",
        "beds": "one_double|one_king|one_queen|two_single|…|null",
        "view": "sea|city|garden|null",
        "accessible": null,
        "smoking": null,
        "max_occupancy": null
      },
      "rate_terms": ["breakfast"],
      "notes": []
    }
  ],
  "groups": [
    {
      "canonical_name": "Deluxe Double, Sea View",
      "members": ["…"],
      "status": "confident | needs_review",
      "reasons": ["…"]
    }
  ],
  "unmapped": [{ "supplier_room_name": "…", "reason": "…" }]
}
```
