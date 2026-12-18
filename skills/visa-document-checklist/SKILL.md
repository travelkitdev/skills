---
name: visa-document-checklist
description: Prepares a per-traveller checklist of the entry documents to confirm for a trip - passport validity and issue-date checks computed from a quoted official rule, visa or electronic travel authorisation (for example UK ETA, US ESTA, Canada eTA) to check for each destination and transit country, and supporting documents such as return tickets, accommodation, funds, insurance and consent letters for minors - with each requirement linked to the official government source to verify it. Says clearly that it is not legal advice and that the official source and the carrier decide. Use when a traveller asks "what documents do I need?", "is my passport valid enough?" or "do I need a visa or an ETA?". Never decides a visa requirement from memory; without a cited official source it lists the check, where to do it and what to have ready.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/visa-document-checklist"
  version: "0.1.0"
---

# Visa document checklist

Help a traveller arrive at the border with the right documents. Entry rules depend on nationality, residence, purpose, length of stay, route and dates, and they change; the destination government and the carrier decide. You collect the facts, compute what can be computed from a quoted rule, and produce a checklist where every requirement points to the official place to confirm it.

**Not legal advice.** Every output says, in plain words, that this is a checklist to help the traveller verify requirements with official sources, not legal or immigration advice, and that the official source, the border authority and the carrier have the final word.

## When to use

- "What documents do I need for my trip to France?", "Is my passport valid long enough?"
- "Do I need a visa or an ETA for a transit in London?", "What does my child need to travel with one parent?"
- A multi-country trip where each country and transit point needs its own check.

## When not to use

- A visa application has been refused, the traveller has an immigration case, or the stakes are high (residence, work, study, asylum): refer to the official authority and a qualified immigration adviser.
- General destination research (safety, costs, climate): use a destination research skill.

## Workflow

1. **Collect per traveller** ([fact checklist](references/fact-checklist.md)): every nationality and passport held, passport issue and expiry dates, residence permits, purpose and length of stay, full route with dates including transits (and whether the traveller leaves the airport), age and who the child travels with, and previous visa refusals or overstays if the traveller chooses to share them.
2. **List the countries** to check: each destination and each transit country, in order, with entry and exit dates.
3. **Compute what can be computed**: passport validity and issue-date checks only against a rule quoted from an official source ([official sources](references/official-sources.md)), with the dates and arithmetic shown. If no rule is quoted for that country, list the check and where to confirm it; do not assume a validity period.
4. **Visa and travel authorisation**: for each country, write what to check (visa, electronic travel authorisation, transit visa, visa-free stay and its limit) and the official source. State a requirement as fact only if you retrieved it from the official source in this session (cite URL and date); otherwise say "to confirm" and do not answer yes or no.
5. **Supporting documents** with the [checklist template](references/checklist-template.md): onward or return ticket, accommodation, proof of funds, insurance, invitation letters, consent letters and birth certificates for minors, vaccination certificates - each as "may be asked for; confirm on the official page".
6. **Timing**: processing times and how early to apply come from the official source; flag that applications should start well before travel and that the carrier may refuse boarding if documents are missing.
7. **Produce the checklist**, per traveller and per country, with the not-legal-advice statement.

## Rules

- **Official sources only**: the destination government (immigration, foreign affairs, border authority), its embassies and consulates, and the traveller's own government's travel pages. The carrier's document checker is useful but secondary. Blogs, visa agencies and forums are not sources.
- **No decisions from memory.** Never state that a nationality does or does not need a visa, an authorisation, a vaccination or a passport validity period unless you cite the official source and its date in this session.
- **Show date arithmetic** for passport checks, using the exact entry and exit dates.
- **Each nationality separately**; dual nationals should check which passport to use for entry and exit, per official guidance.
- **Unofficial lookalike sites** charge extra fees for authorisations; tell the traveller to apply only through the government's official site linked from the official source.
- **Not legal advice**, stated in every answer.

## Output

1. **Short answer** - what is already clear (for example a passport check that fails), what must be confirmed, and the not-legal-advice statement.
2. **Per traveller, per country** - checks with status (`ok per quoted rule`, `fails per quoted rule`, `to confirm`) and the official source.
3. **Passport checks** - rule quoted, dates, arithmetic, result.
4. **Supporting documents** - list, each marked "may be asked for; confirm".
5. **Next steps** - what to do first (renew passport, apply for authorisation), with official links.
