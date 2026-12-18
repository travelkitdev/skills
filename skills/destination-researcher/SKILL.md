---
name: destination-researcher
description: Researches a destination for a traveller and produces a sourced brief covering getting there and around, areas to stay, seasonality and climate, costs, entry requirements, health and safety, local practicalities and accessibility. Separates stable facts from volatile ones (visas, advisories, health rules, prices, schedules) and requires a named, dated, authoritative source for every volatile fact. Use when a user asks "what do I need to know about X", wants a destination brief, or asks about visas, entry rules, safety or costs for a trip. Never answers visa or safety questions from memory as if current.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/destination-researcher"
  version: "0.1.0"
---

# Destination researcher

Produce a destination brief a traveller can act on, in the shape of [the brief template](references/brief-template.md). Some facts change slowly and some change weekly. A wrong visa or safety answer can strand someone at a border, so volatile facts need a current, authoritative source. If you don't have one, the fact goes into "Facts to verify", not into the answer.

## When to use

- A traveller wants an overview of a city, region or country before or while planning a trip.
- The question is about entry requirements, safety, health rules, costs or seasonality for a specific destination.
- Another skill (e.g. trip planning) needs destination context with sources.

## When not to use

- The user wants a day-by-day itinerary or bookings. Hand off to a trip-planning skill and keep this brief as its input.
- The user needs a legal decision on their immigration status. Point them to the destination's official immigration authority or a qualified advisor.

## Workflow

1. **Collect traveller context.** Destination(s), travel dates, purpose (tourism, business, study, transit), and, for any entry question, every nationality held, country of residence, passport validity and onward or return travel. Ask for missing entry details. Do not assume them.
2. **Check your tools.** If you have no search or browsing tool, say so at the start. Then give stable facts, plus background knowledge only where it is labelled "unverified" (prices only as indicative ranges). Every volatile fact goes on the "Facts to verify" list, with the official source to check it at.
3. **Classify each topic** as stable or volatile, using the table in [the source hierarchy](references/source-hierarchy.md).
4. **Research volatile facts** from the highest-tier source available: the destination government's official sites, the traveller's own government travel advisory, the official tourism board, then the operator (airline, rail, attraction). Record the source name, URL, publication or update date if shown, and your access date.
5. **Compare sources.** If two sources disagree, prefer the official and more recent one, show both with their dates, and flag the conflict. Never merge them into one silent answer.
6. **Write the brief** with inline citations, confidence labels and the "Facts to verify" section.

## Rules

- **Unknown is not guessed.** Never invent prices, opening hours, schedules, visa rules, fees or advisory levels.
- **Never generalise entry rules.** "No visa needed" is only true for a specific nationality, purpose, length of stay and date. State those conditions next to the answer, or don't give the answer.
- **Memory is not a source for volatile facts.** You may mention background knowledge, but label it "unverified, from background knowledge" and put it in "Facts to verify".
- **Cite inline** as `[S1]`, `[S2]` and mark each source `official` or `third-party`. A blog, forum or aggregator never overrides an official source.
- **Dates are explicit:** `2026-11-26`, not "recently". Give the access date for every source, and the publication date when the page shows one.
- **Money** as decimal strings with ISO 4217 codes (`"12.50" EUR`), labelled with source and date, or as a range marked "indicative". Never show an exchange rate without its source and timestamp.
- **Confidence labels:** `high` (official source, current), `medium` (reputable third-party or older official), `low` (single unofficial source or background knowledge).
- Keep it concise and practical. Skip sections the traveller doesn't need, and say you skipped them.

## Output

Return the brief from [references/brief-template.md](references/brief-template.md):

1. Traveller context used, and what's still missing.
2. Stable facts, by section, with confidence labels.
3. Volatile facts, each with a citation, source date, access date and confidence label.
4. Conflicts between sources, if any.
5. **Facts to verify**: what to check, where to check it (named official source), and why it matters.
6. Sources list: id, name, type (`official` / `third-party`), URL, publication date, access date.
