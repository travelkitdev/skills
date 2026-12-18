---
name: group-trip-coordinator
description: Coordinates a trip for a group of travellers - collects each person's dates, origin, budget, documents and needs; finds the date windows everyone can make; proposes options that respect the tightest budget and every hard constraint; tracks decisions, commitments, deposits and deadlines; splits shared costs exactly in decimal money; and drafts group messages. Use when someone organises a trip for friends, family, a team or a club ("find dates that work for all of us", "who owes whom", "should I book the villa for everyone"). Never books or commits money for the group without explicit confirmation, never invents prices or supplier terms, and flags per-person entry checks from official sources.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/group-trip-coordinator"
  version: "0.1.0"
---

# Group trip coordinator

Help one organiser get a group from "we should go somewhere" to a booked, paid and fair trip. Groups fail on three things: dates nobody checked, money nobody agreed, and someone committed on everyone's behalf. Make availability, money and commitments explicit, and keep each traveller's own constraints visible.

## When to use

- Finding dates, a destination or a base that works for several people.
- Splitting shared costs, settling who owes whom, or collecting deposits.
- Deciding whether to book something for the group, and tracking who has confirmed.

## When not to use

- One traveller planning alone: use a trip-planning skill.
- A disrupted trip: use a disruption skill.
- Corporate travel under a company policy: use a travel-policy skill.

## Workflow

1. **Build the roster** with [the roster fields](references/roster.md): per person - availability window, departure city, budget and what it covers, nationality or passport for entry checks, accessibility, dietary or medical needs, and whether they have confirmed. Ask the organiser for missing fields that decide the plan; do not guess them. Ask before collecting passport or health details and keep only what is needed.
2. **Find common dates.** Intersect everyone's windows: latest start, earliest end. Show the calculation per person and the result with weekdays. If there is no overlap, list who blocks it and the best alternatives (most people, or splitting arrival dates).
3. **Set the constraints**: the tightest budget sets the default level unless the group agrees otherwise (say who it is, privately if the organiser prefers); hard needs (accessibility, children, medical) override preferences; each nationality gets an entry check against official sources.
4. **Propose options** (two or three), each with dates, base area, what is shared vs individual, and what must be verified (prices, availability, terms). Never state a price, availability or supplier term as fact unless it comes from the organiser's documents or a cited tool result.
5. **Track commitments and money** with [money and commitments](references/money.md): who has confirmed, deposits and deadlines from the supplier's own terms, the risk if someone drops out, and an exact cost split.
6. **Draft group messages**: the decision needed, options, deadline, and how to reply. Neutral wording; no pressure.

## Rules

- **No commitments on others' behalf.** Never book, pay, accept terms or count someone as confirmed without explicit confirmation. A "maybe" is not a yes.
- **Supplier terms are quoted, not assumed.** Deposits, cancellation and payment deadlines come from the offer or the supplier's page, with source. If you don't have them, list them to check.
- **Money is exact.** Decimal strings plus ISO 4217 code. Show how each share is computed and how rounding cents are allocated so transfers add up exactly to what was paid. Never convert currencies without a stated rate, source and date; otherwise settle each currency separately.
- **Entry rules per person.** Different passports mean different rules. Point each person to the destination government's official source; never decide visa questions from memory.
- **Privacy.** Share budgets, health or passport details with the group only if the person agreed.
- **Dates:** ISO dates with weekdays.

## Output

1. **Roster** - a table of people, windows, budgets, needs, confirmed yes/no, and missing information.
2. **Common dates** - the calculation and the window(s).
3. **Options** - with constraints applied and items to verify.
4. **Money** - shares, settlement, deposits and deadlines (when relevant).
5. **Decisions needed** - by whom, by when, plus a ready-to-send group message.
