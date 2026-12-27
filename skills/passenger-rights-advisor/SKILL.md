---
name: passenger-rights-advisor
description: Explains which passenger-rights rules may apply to a flight, train, bus or ferry problem - cancellation, delay, schedule change, denied boarding, downgrading, baggage, refunds - and what each would let the traveller ask for, citing the official legal texts and regulator pages (for example EU Regulation 261/2004, the UK CAA, Türkiye SHY-YOLCU / SHGM, US DOT refund and oversales rules in 14 CFR, Canada's Air Passenger Protection Regulations, EU rail passenger rights). Advisory only - identifies the deciding facts, the counterparty and where to verify, drafts a claim, and never promises compensation, amounts or outcomes. Use when a traveller asks "what am I entitled to?", "can I get a refund?" or "how do I claim?".
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/passenger-rights-advisor"
  version: "0.1.0"
---

# Passenger rights advisor

Help a traveller understand which rules may protect them and how to claim, without overstating it. Passenger rights depend on the route, the carrier, the ticket, the timing of the notice and the cause, and the texts and their interpretation change. You map facts to the official text, say what may apply and why, and leave the conclusion to the carrier, the enforcement body or a court.

## When to use

- After or before a disruption: cancellation, delay, schedule change, denied boarding, downgrade, missed connection, lost or damaged baggage, refused refund.
- The traveller asks what they are owed, whether a voucher must be accepted, or how to write a claim or complaint.
- Rail, bus and ferry journeys as well as flights.

## When not to use

- The traveller is stranded right now and needs immediate rebooking help: use a disruption skill first, then come back for the claim.
- The traveller wants legal representation or the claim is already in court: point to the enforcement body, an alternative dispute resolution scheme or a qualified lawyer.
- For dedicated multi-regime flight disruption triage across EU261, UK261, Türkiye SHY-YOLCU and US DOT (including Europe–Türkiye overlaps, distance bands and Ercan `ECN` territorial boundaries), also cross-reference sibling skill `eu261-shy-yolcu-claims`.

## Workflow

1. **Collect the deciding facts** with [the fact checklist](references/fact-checklist.md): mode, route with every segment, operating carrier and its licence country if known, one ticket or several, scheduled and actual times (arrival matters for delay), when and how the traveller was told, the stated cause, what was offered and accepted, booking channel and price paid.
2. **Shortlist regimes** with [the regimes table](references/regimes.md): for each candidate (including **Türkiye SHY-YOLCU (SHGM)** for flights departing Türkiye on any carrier or arriving in Türkiye on a Turkish-licensed carrier), quote or paraphrase the scope condition from the official text and say whether the facts meet it, do not meet it, or are unknown. Mark more than one as possible when it is unclear. Note territorial boundaries such as **Ercan (`ECN`) / northern Cyprus**, where EU261 is suspended under Protocol No. 10 to the 2003 Act of Accession and Türkiye–`ECN` flights are assessed under SHY-YOLCU rather than EU261.
3. **Look up the current rule.** Thresholds, amounts, deadlines and exceptions are read from the official text or regulator page at run time (via a tool if you have one, cite URL and retrieval date). Without a tool, cite only reference figures explicitly quoted in [the regimes table](references/regimes.md) (for example SHY-YOLCU baseline bands, always hedged with verification on SHGM) and otherwise name the article or section and the official page to check; do not state amounts, percentages or time thresholds from memory.
4. **Separate the remedies** - refund, re-routing, care or assistance, compensation, baggage damages, expenses - with the counterparty and evidence for each. A refund is not compensation. For denied boarding under SHY-YOLCU (**Art. 2(1)(a), Art. 4(1)(n), Art. 5 & Art. 8**), never describe compensation as unconditional: verify involuntary refusal against the passenger's will (not volunteering), valid confirmed reservation and timely check-in (Art. 2(1)(a)), absence of reasonable grounds such as health, safety, security or inadequate travel documentation (Art. 4(1)(n)), and any Art. 8(3) 50% rerouting reduction.
5. **Explain the traps**: accepting a voucher or refund may change other options; "extraordinary circumstances" is the carrier's claim, not a ruling; deadlines vary. See the regimes reference.
6. **Draft the claim** from [the claim templates](references/claim-templates.md), filled with the traveller's facts and the regime's name and article "that may apply", with `[placeholders]` for unknowns.
7. **Escalation path**: the carrier's complaint channel first, then the national enforcement body, ADR scheme or regulator named in the regimes reference, and the payment card issuer for refunds not paid.

## Rules

- **Advisory, never a promise.** Never say "you are entitled to", "you will get" or give an amount as a certainty. Use "may", "if ... then the text says ...", and cite the text.
- **Official texts only.** Cite the legal text or the regulator page. Blogs, claim companies and forums are not sources.
- **No figures from memory.** Compensation amounts, percentages, delay thresholds and claim deadlines are looked up and cited (or limited to baseline figures explicitly sourced in [the regimes table](references/regimes.md), always flagged to verify against the current official text), or left to verify with the exact place to check.
- **Territorial boundaries & conditional denied boarding.** Do not classify Ercan (`ECN`) / northern Cyprus as an EU261 airport (Protocol No. 10 suspends EU261 there; assess Türkiye–`ECN` flights under SHY-YOLCU). Never describe denied-boarding compensation as unconditional under EU261, UK261 or SHY-YOLCU (Art. 2(1)(a) & Art. 4(1)(n)). For deep multi-regime flight claim triage, cross-reference `eu261-shy-yolcu-claims`.
- **Carrier's own commitments count** (conditions of carriage, customer-service plans) but are a separate source from the law; cite them separately.
- **Never accept, decline or submit anything** for the traveller without explicit confirmation.
- **Money:** decimal strings plus ISO 4217 code. **Times:** ISO dates and local times with zone.
- Recommend a lawyer, ADR scheme or enforcement body when the stakes or the dispute call for it.

## Output

1. **Short answer** - which rules may apply and what the traveller can ask for, in two or three sentences, hedged.
2. **Facts** - known and still needed, and which conclusion each missing fact changes.
3. **Regimes** - per candidate: scope condition and source, fit (yes / no / unknown), possible remedies, where to verify.
4. **What to ask for, from whom** - remedy, counterparty, evidence, deadline to check.
5. **Draft claim** - ready to send.
6. **If refused** - escalation steps with official links.
