# TravelKit.dev Agent Skills

[![skills.sh](https://img.shields.io/badge/skills.sh-travelkitdev%2Fskills-0f766e.svg)](https://skills.sh/travelkitdev/skills)
[![Glama MCP Connector](https://img.shields.io/badge/Glama-skills--mcp-0f766e.svg)](https://glama.ai/mcp/connectors/dev.travelkit/skills-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-0f766e.svg)](./LICENSE)

Open-source travel integration hub & curated collection of **50 MIT-licensed agent skills** for travel engineering and AI travel agents — maintained by **[TravelKit.dev](https://travelkit.dev/skills)** (**not a booking broker or OTA**).

```bash
# Install all 50 skills or a single skill in Claude Code, Cursor, Codex, Windsurf, or Antigravity:
npx skills add travelkitdev/skills --skill=fare-rules-parser
# -> Installed fare-rules-parser (SKILL.md + references + YAML evals)
```

Every skill follows the [Agent Skills](https://agentskills.io) standard (`SKILL.md`, plus optional `references/`, `fixtures/`, and `evals/` where applicable), passes structural validation in CI, and ships YAML evaluation cases (`skills/<slug>/evals/*.yaml`) alongside recorded summary results (`skills/<slug>/evals/RESULTS.json`, aggregated in `evals/summary.json`) from TravelKit's internal evaluation harness.

> **Multi-client manifests included:** `.claude-plugin/`, `.cursor-plugin/`, `.codex-plugin/`, `.agents/plugins/`, and `gemini-extension.json` — plus hosted zero-install MCP access at `https://mcp.travelkit.dev/skills`.

---

## Quick Install

### Using `npx skills` (Recommended — Claude Code, Cursor, Codex, Antigravity, Windsurf, OpenCode)

> Requires **Node.js >= 22.0.0** for `npx` / CLI commands.

Install the full travel skill set interactively:

```bash
npx skills add travelkitdev/skills
```

Install a single skill:

```bash
npx skills add travelkitdev/skills --skill=fare-rules-parser
```

Install directly for a specific agent:

```bash
npx skills add travelkitdev/skills -a claude-code
npx skills add travelkitdev/skills -a cursor
npx skills add travelkitdev/skills -a codex
```

### Using Claude Code Plugin Marketplace

```text
/plugin marketplace add travelkitdev/skills
/plugin install travelkit-skills@travelkitdev-skills
```

### Using Remote MCP (Claude Desktop, ChatGPT Connectors, Cursor — Zero Install)

You can also browse and load all 50 first-party `SKILL.md` instructions and 8 packs directly over MCP (tools, `travelkit://skills/<slug>` resources, and MCP prompts) with zero local installation:

- **Streamable HTTP URL:** `https://mcp.travelkit.dev/skills`
- **Local stdio:** `npx -y @travelkit/skills-mcp` (requires **Node.js >= 22.0.0**)

This repository also ships `.codex-plugin/plugin.json` for portable OpenAI Codex / Agent Plugins discovery.

### Using the Shell Installer (Local Clone)

Clone this repository once, then run `install.sh` **from your own project directory** (the default `--target` is `./.agents/skills` relative to your current working directory — or pass `--target` explicitly). Existing skill folders are preserved unless you pass `--force`. Installing individual skills (`--skill`) or all skills (`--all`) uses Bash (zero external runtime dependencies); resolving curated packs (`--pack` and pack listings in `--list`) requires **Node.js >= 22.0.0**.

```bash
git clone https://github.com/travelkitdev/skills.git ~/travelkit-skills

# From your own project root, install a single skill into ./.agents/skills/ (pure Bash)
cd /path/to/your-project
~/travelkit-skills/install.sh --skill fare-rules-parser

# Install a curated skill pack into ./.agents/skills/ (requires Node.js to read packs/packs.json)
~/travelkit-skills/install.sh --pack travel-integration-toolkit

# Install all skills into ~/.claude/skills/ (pass --force to overwrite existing directories)
~/travelkit-skills/install.sh --all --target ~/.claude/skills
```

---

## Curated Skill Packs (8)

Bundle related skills together for common travel workflows (defined in [`packs/packs.json`](./packs/packs.json)):

| Pack | Purpose | Included Skills | Reference |
| --- | --- | --- | --- |
| **Hotel content pipeline** | Four developer skills for merging hotel supplier content: match properties, map rooms, normalize rates and parse cancellation policies. | `hotel-mapping`, `room-mapping`, `rate-normalizer`, `cancellation-policy-parser` | [Pack](https://travelkit.dev/skills/packs/hotel-content-pipeline) |
| **Travel MCP builder kit** | Three developer skills for building an MCP server over a travel API: design the schemas, plan the server and generate edge-case tests. | `travel-schema-designer`, `travel-mcp-builder`, `travel-test-generator` | [Pack](https://travelkit.dev/skills/packs/travel-mcp-builder-kit) |
| **Trip planning agent** | Agent skills for planning a trip and handling what goes wrong: destination research, day-by-day itineraries, and disruptions. | `destination-researcher`, `trip-planner`, `travel-disruption` | [Pack](https://travelkit.dev/skills/packs/trip-planning-agent) |
| **Before you go: trip preparation agent** | Four agent skills for getting a booked trip ready: budget it, confirm entry documents, check the baggage rules and build a packing list. | `travel-budget-planner`, `visa-document-checklist`, `baggage-rules-checker`, `packing-list-builder` | [Pack](https://travelkit.dev/skills/packs/before-you-go) |
| **Getting there: journey planning agent** | Four agent skills for the journey itself: plan rail legs, check flight connections, decide cash or points, and know the rights if it goes wrong. | `rail-trip-planner`, `connection-time-checker`, `loyalty-points-value-checker`, `passenger-rights-advisor` | [Pack](https://travelkit.dev/skills/packs/getting-there-agent) |
| **Travel integration toolkit** | Four developer skills for travel booking plumbing: parse confirmations, resolve airport codes, retry supplier calls and export calendars. | `booking-confirmation-parser`, `airport-code-resolver`, `travel-api-retry-handler`, `itinerary-ics-exporter` | [Pack](https://travelkit.dev/skills/packs/travel-integration-toolkit) |
| **Safe booking agent kit** | Three developer skills for safe autonomous travel bookings: AI booking safety gates, NDC offer-to-order flows and travel payment/VCC architectures. | `ai-travel-booking-safety`, `ndc-offer-order-designer`, `travel-payments-vcc-architect` | [Pack](https://travelkit.dev/skills/packs/safe-booking-agent-kit) |
| **Hospitality and mobility kit** | Four skills spanning PMS hospitality integrations, ACRISS rental car normalization, multi-operator rail planning and travel eSIM selection. | `hospitality-pms-integrator`, `acriss-car-code-normalizer`, `rail-trip-planner`, `travel-esim-selector` | [Pack](https://travelkit.dev/skills/packs/hospitality-and-mobility-kit) |

## Companion Cursor Rules (6)

Pair the packs above with the matching [`cursor-rules/*.mdc`](https://github.com/travelkitdev/examples/tree/main/cursor-rules) domain rules for project context in Cursor:

| Skill Pack | Companion Cursor Rule(s) | Shared Domain |
| --- | --- | --- |
| **Hotel content pipeline** | [`travelkit-hotel-distribution.mdc`](https://github.com/travelkitdev/examples/blob/main/cursor-rules/travelkit-hotel-distribution.mdc)<br>[`travelkit-hotel-inventory-and-pricing.mdc`](https://github.com/travelkitdev/examples/blob/main/cursor-rules/travelkit-hotel-inventory-and-pricing.mdc) | Property/room mapping, canonical IDs, rate normalization, cancellation cutoffs and occupancy pricing. |
| **Travel MCP builder kit** | [`travelkit-agentic-travel-commerce.mdc`](https://github.com/travelkitdev/examples/blob/main/cursor-rules/travelkit-agentic-travel-commerce.mdc) | MCP tool boundaries, read-only vs write safety, HITL gates and resilient supplier fan-out. |
| **Trip planning agent** | [`travelkit-flight-distribution.mdc`](https://github.com/travelkitdev/examples/blob/main/cursor-rules/travelkit-flight-distribution.mdc)<br>[`travelkit-hotel-inventory-and-pricing.mdc`](https://github.com/travelkitdev/examples/blob/main/cursor-rules/travelkit-hotel-inventory-and-pricing.mdc) | Trip disruption: flight delays/connections, carrier liability and hotel cancellation cutoffs. |
| **Before you go: trip preparation agent** | [`travelkit-flight-distribution.mdc`](https://github.com/travelkitdev/examples/blob/main/cursor-rules/travelkit-flight-distribution.mdc) | Baggage allowances and operating-carrier rules vary by fare family and carrier. |
| **Getting there: journey planning agent** | [`travelkit-flight-distribution.mdc`](https://github.com/travelkitdev/examples/blob/main/cursor-rules/travelkit-flight-distribution.mdc) | DST-safe connection math, MCT/self-transfer risk, operating carrier and passenger-rights liability. |
| **Travel integration toolkit** | [`travelkit-agentic-travel-commerce.mdc`](https://github.com/travelkitdev/examples/blob/main/cursor-rules/travelkit-agentic-travel-commerce.mdc)<br>[`travelkit-flight-distribution.mdc`](https://github.com/travelkitdev/examples/blob/main/cursor-rules/travelkit-flight-distribution.mdc)<br>[`travelkit-travel-payments.mdc`](https://github.com/travelkitdev/examples/blob/main/cursor-rules/travelkit-travel-payments.mdc) | Retry/backoff and circuit breakers, PNR vs e-ticket and timezone handling, idempotent booking retries. |
| **Safe booking agent kit** | [`travelkit-agentic-travel-commerce.mdc`](https://github.com/travelkitdev/examples/blob/main/cursor-rules/travelkit-agentic-travel-commerce.mdc)<br>[`travelkit-flight-distribution.mdc`](https://github.com/travelkitdev/examples/blob/main/cursor-rules/travelkit-flight-distribution.mdc)<br>[`travelkit-travel-payments.mdc`](https://github.com/travelkitdev/examples/blob/main/cursor-rules/travelkit-travel-payments.mdc) | HITL booking safety, NDC offer/order re-pricing, payments/VCC settlement and refunds. |
| **Hospitality and mobility kit** | [`travelkit-hotel-distribution.mdc`](https://github.com/travelkitdev/examples/blob/main/cursor-rules/travelkit-hotel-distribution.mdc)<br>[`travelkit-hotel-inventory-and-pricing.mdc`](https://github.com/travelkitdev/examples/blob/main/cursor-rules/travelkit-hotel-inventory-and-pricing.mdc) | PMS/CRS/channel-manager boundaries, ARI sync, occupancy/tax splits and canonical property IDs. |

> [`travelkit-travel-affiliate-and-attribution.mdc`](https://github.com/travelkitdev/examples/blob/main/cursor-rules/travelkit-travel-affiliate-and-attribution.mdc) covers affiliate deep links and attribution; no curated pack targets that domain yet.

---

## Travel Domain Skills (21)

Skills that teach AI agents deterministic, source-grounded travel rules without hallucinating fees, visa policies, or passenger rights.

| Skill | What it does | Categories | Evals | Docs |
| --- | --- | --- | --- | --- |
| [`accessible-travel-planner`](./skills/accessible-travel-planner/SKILL.md) | Plans travel around a disabled traveller's own needs: measurable questions for operators, assistance deadlines and official rules. | flights, lodging, destinations | 3/3 | [Page](https://travelkit.dev/skills/accessible-travel-planner) |
| [`baggage-rules-checker`](./skills/baggage-rules-checker/SKILL.md) | Checks bags and packing lists against the baggage and safety rules that govern the itinerary, citing carrier and regulator sources. | flights | 3/3 | [Page](https://travelkit.dev/skills/baggage-rules-checker) |
| [`child-policy-quote-checker`](./skills/child-policy-quote-checker/SKILL.md) | Validates hotel child age cutoffs (check-in vs check-out age), extra-bed rules and room occupancy limits before quoting family stays. | lodging | 3/3 | [Page](https://travelkit.dev/skills/child-policy-quote-checker) |
| [`coastal-forecast-brief`](./skills/coastal-forecast-brief/SKILL.md) | Summarizes coastal holiday conditions (wave height, sea temperature, wind, UV and tides) with strict safety boundaries against offshore extrapolation. | weather, destinations | 3/3 | [Page](https://travelkit.dev/skills/coastal-forecast-brief) |
| [`connection-time-checker`](./skills/connection-time-checker/SKILL.md) | Checks whether a flight connection or self-transfer is workable: exact times across time zones, MCT sources, terminal and border steps. | flights | 3/3 | [Page](https://travelkit.dev/skills/connection-time-checker) |
| [`cruise-itinerary-comparator`](./skills/cruise-itinerary-comparator/SKILL.md) | Compares ocean and river cruises on port hours vs sea days, cabin categories, mandatory taxes and gratuities, airport margins and cancellation tiers. | activities, lodging | 3/3 | [Page](https://travelkit.dev/skills/cruise-itinerary-comparator) |
| [`destination-researcher`](./skills/destination-researcher/SKILL.md) | Researches a destination and produces a sourced, dated brief that separates stable facts from volatile ones like entry rules, advisories and prices. | destinations, visa-and-entry | 3/3 | [Page](https://travelkit.dev/skills/destination-researcher) |
| [`eu261-shy-yolcu-claims`](./skills/eu261-shy-yolcu-claims/SKILL.md) | Evaluates EU261, UK261, Turkey SHY-YOLCU and US DOT flight disruption rights strictly from supplied itinerary facts and reference tables, not legal advice. | flights, travel-data | 7/7 | [Page](https://travelkit.dev/skills/eu261-shy-yolcu-claims) |
| [`group-trip-coordinator`](./skills/group-trip-coordinator/SKILL.md) | Coordinates a group trip: common dates, tightest budget and needs, commitments and deposits, exact cost splits and group messages. | destinations, lodging | 3/3 | [Page](https://travelkit.dev/skills/group-trip-coordinator) |
| [`loyalty-points-value-checker`](./skills/loyalty-points-value-checker/SKILL.md) | Compares cash with miles or points for one booking: value per point, cash still due on the award, earning forgone and transfer ratios. | flights, lodging | 3/3 | [Page](https://travelkit.dev/skills/loyalty-points-value-checker) |
| [`multi-city-stopover-optimizer`](./skills/multi-city-stopover-optimizer/SKILL.md) | Compares multi-city, open-jaw, airline stopover programs and positioning flights by true door-to-door cost and self-transfer risk. | flights | 3/3 | [Page](https://travelkit.dev/skills/multi-city-stopover-optimizer) |
| [`package-component-matcher`](./skills/package-component-matcher/SKILL.md) | Decomposes holiday packages into hotel, flight, baggage and transfer components to compare fairly against standalone bookings. | lodging, flights | 3/3 | [Page](https://travelkit.dev/skills/package-component-matcher) |
| [`packing-list-builder`](./skills/packing-list-builder/SKILL.md) | Builds a trip-specific packing list: quantities from length and laundry, cabin vs checked against the booked allowance, regulated items flagged. | destinations, flights | 3/3 | [Page](https://travelkit.dev/skills/packing-list-builder) |
| [`passenger-rights-advisor`](./skills/passenger-rights-advisor/SKILL.md) | Explains which passenger-rights rules may apply to a disrupted flight, train, bus or ferry, citing official texts, and drafts the claim. | flights, ground-transport | 3/3 | [Page](https://travelkit.dev/skills/passenger-rights-advisor) |
| [`rail-trip-planner`](./skills/rail-trip-planner/SKILL.md) | Plans multi-operator and multi-stop rail trips: station hub disambiguation, single vs separate tickets, connection buffers, seat/luggage reservations, and rail-pass value comparisons. | ground-transport | 3/3 | [Page](https://travelkit.dev/skills/rail-trip-planner) |
| [`schengen-90-180-calculator`](./skills/schengen-90-180-calculator/SKILL.md) | Deterministically calculates Schengen 90/180-day rolling window stay allowances, overstay risks and earliest legal re-entry dates. | visa-and-entry | 3/3 | [Page](https://travelkit.dev/skills/schengen-90-180-calculator) |
| [`travel-budget-planner`](./skills/travel-budget-planner/SKILL.md) | Builds a trip budget from the traveller's own quotes: exact decimal totals, sourced exchange rates, booked vs quoted vs estimated lines and a contingency. | destinations | 3/3 | [Page](https://travelkit.dev/skills/travel-budget-planner) |
| [`travel-disruption`](./skills/travel-disruption/SKILL.md) | Helps a traveller through cancellations, delays, missed connections, lost bags and overbooked hotels with triage, claim types and message drafts. | flights, lodging | 3/3 | [Page](https://travelkit.dev/skills/travel-disruption) |
| [`travel-esim-selector`](./skills/travel-esim-selector/SKILL.md) | Matches trip countries, duration and data needs against a supplied eSIM catalog, flagging carrier locks, activation clocks and voice/SMS 2FA limits. | travel-data | 3/3 | [Page](https://travelkit.dev/skills/travel-esim-selector) |
| [`trip-planner`](./skills/trip-planner/SKILL.md) | Plans realistic day-by-day trip itineraries from traveller constraints, with labelled assumptions and a verify-before-booking checklist. | destinations, activities | 3/3 | [Page](https://travelkit.dev/skills/trip-planner) |
| [`visa-document-checklist`](./skills/visa-document-checklist/SKILL.md) | Per-traveller, per-country checklist of entry documents to confirm, with passport dates checked against a quoted official rule. Not legal advice. | visa-and-entry | 3/3 | [Page](https://travelkit.dev/skills/visa-document-checklist) |

---

## Travel Engineering Skills (29)

Skills for software engineers integrating GDS, NDC, PMS, payments, OTA, OCTO, GTFS, hotel and travel MCP APIs.

| Skill | What it does | Categories | Evals | Docs |
| --- | --- | --- | --- | --- |
| [`acriss-car-code-normalizer`](./skills/acriss-car-code-normalizer/SKILL.md) | Decodes and normalizes 4-letter ACRISS/SIPP car rental codes across supplier feeds, flagging transmission, EV/hybrid, mileage, fuel and CDW excess mismatches. | car-rental, engineering | 3/3 | [Page](https://travelkit.dev/skills/acriss-car-code-normalizer) |
| [`ai-travel-booking-safety`](./skills/ai-travel-booking-safety/SKILL.md) | Audits AI travel booking agents for price-drift revalidation, idempotency, HITL payment gates, passport/PII redaction and provider AI-terms compliance. | engineering, flights, lodging | 3/3 | [Page](https://travelkit.dev/skills/ai-travel-booking-safety) |
| [`airport-code-resolver`](./skills/airport-code-resolver/SKILL.md) | Resolves IATA, ICAO and city codes and place names against a supplied airport dataset, flagging ambiguous, closed and duplicate codes. | flights, travel-data, engineering | 3/3 | [Page](https://travelkit.dev/skills/airport-code-resolver) |
| [`ari-reconciliation`](./skills/ari-reconciliation/SKILL.md) | Audits day-by-day Availability, Rates and Inventory (ARI) drift between a hotel PMS, channel manager and OTA channels. | lodging, engineering | 3/3 | [Page](https://travelkit.dev/skills/ari-reconciliation) |
| [`booking-confirmation-parser`](./skills/booking-confirmation-parser/SKILL.md) | Turns e-ticket receipts, PNR displays and hotel confirmation emails into a structured booking record, quoting the source line for every field. | flights, lodging, engineering | 3/3 | [Page](https://travelkit.dev/skills/booking-confirmation-parser) |
| [`cancellation-policy-parser`](./skills/cancellation-policy-parser/SKILL.md) | Turns free-text travel cancellation policies into a time-zone-aware penalty schedule, quoting the source for every term. | lodging, engineering | 6/6 | [Page](https://travelkit.dev/skills/cancellation-policy-parser) |
| [`carbon-estimate-helper`](./skills/carbon-estimate-helper/SKILL.md) | Computes trip emission estimates only from a caller-supplied methodology and factor set, showing the arithmetic, scope, factor source and uncertainty. | engineering | 3/3 | [Page](https://travelkit.dev/skills/carbon-estimate-helper) |
| [`currency-conversion-handler`](./skills/currency-conversion-handler/SKILL.md) | Converts and splits travel money with decimal arithmetic, ISO 4217 minor units, a recorded rate source, timestamp and direction, and a stated rounding mode. | payments, engineering | 3/3 (1 pending) | [Page](https://travelkit.dev/skills/currency-conversion-handler) |
| [`fare-rules-parser`](./skills/fare-rules-parser/SKILL.md) | Turns airline fare rule text into structured change, refund and no-show conditions per fare component, quoting the source for every term. | flights, engineering | 3/3 | [Page](https://travelkit.dev/skills/fare-rules-parser) |
| [`flight-offer-normalizer`](./skills/flight-offer-normalizer/SKILL.md) | Normalizes flight offers from different suppliers into one comparable shape with offset-aware durations, carriers, baggage and decimal price breakdowns. | flights, engineering | 3/3 | [Page](https://travelkit.dev/skills/flight-offer-normalizer) |
| [`gtfs-realtime-reconciler`](./skills/gtfs-realtime-reconciler/SKILL.md) | Reconciles static GTFS schedules with live GTFS-RT TripUpdates and ServiceAlerts, handling >24:00 service-day times and cancellations. | ground-transport, engineering | 3/3 | [Page](https://travelkit.dev/skills/gtfs-realtime-reconciler) |
| [`hospitality-pms-integrator`](./skills/hospitality-pms-integrator/SKILL.md) | Designs and audits PMS integrations (Mews, Apaleo, Cloudbeds, Guesty): webhook idempotency, ARI sync windows, occupancy/tax splits and overbooking guards. | lodging, engineering | 3/3 | [Page](https://travelkit.dev/skills/hospitality-pms-integrator) |
| [`hotel-mapping`](./skills/hotel-mapping/SKILL.md) | Decides whether supplier hotel records are the same property using location, address, IDs and contacts — never name alone. | lodging, travel-data | 3/3 | [Page](https://travelkit.dev/skills/hotel-mapping) |
| [`hotel-offer-equivalence`](./skills/hotel-offer-equivalence/SKILL.md) | Verifies whether two hotel offers are truly comparable across room type, board basis, occupancy, taxes, cancellation and member rates. | lodging, engineering | 3/3 | [Page](https://travelkit.dev/skills/hotel-offer-equivalence) |
| [`hotel-price-accuracy-triage`](./skills/hotel-price-accuracy-triage/SKILL.md) | Diagnoses metasearch hotel price mismatches across search feed, landing page and checkout by separating taxes, resort fees, FX and cache drift. | lodging, affiliate, engineering | 3/3 | [Page](https://travelkit.dev/skills/hotel-price-accuracy-triage) |
| [`itinerary-ics-exporter`](./skills/itinerary-ics-exporter/SKILL.md) | Exports itineraries to iCalendar (.ics) files with correct time zones, stable UIDs, SEQUENCE updates, cancellations and RFC 5545 escaping. | engineering | 3/3 | [Page](https://travelkit.dev/skills/itinerary-ics-exporter) |
| [`metasearch-caching-architect`](./skills/metasearch-caching-architect/SKILL.md) | Designs compliant travel metasearch caching, look-to-book budgeting and provider ToS enforcement (live vs cached endpoints). | engineering, affiliate | 3/3 | [Page](https://travelkit.dev/skills/metasearch-caching-architect) |
| [`ndc-offer-order-designer`](./skills/ndc-offer-order-designer/SKILL.md) | Architects IATA NDC Offer/Order integrations (Duffel, Amadeus, Sabre, Travelport): offer TTL, mandatory re-price, ancillaries, webhooks and void-vs-refund. | flights, engineering | 3/3 | [Page](https://travelkit.dev/skills/ndc-offer-order-designer) |
| [`ndc-order-modeler`](./skills/ndc-order-modeler/SKILL.md) | Models the NDC offer-to-order lifecycle - offers, order items, time limits, payment and servicing changes - as a data model and state machine. | flights, engineering | 3/3 | [Page](https://travelkit.dev/skills/ndc-order-modeler) |
| [`octo-standard-integrator`](./skills/octo-standard-integrator/SKILL.md) | Guides engineering teams implementing the OCTO open standard for tours and activities (capabilities, holds, bookings, pickups and webhooks). | activities, engineering | 3/3 | [Page](https://travelkit.dev/skills/octo-standard-integrator) |
| [`rate-normalizer`](./skills/rate-normalizer/SKILL.md) | Normalizes hotel rates from different suppliers into one comparable shape with explicit taxes, fees and amounts due at the property. | lodging, engineering | 3/3 | [Page](https://travelkit.dev/skills/rate-normalizer) |
| [`room-mapping`](./skills/room-mapping/SKILL.md) | Maps supplier room names to canonical room types, separating rate-plan terms and never merging rooms with conflicting attributes. | lodging, travel-data | 3/3 | [Page](https://travelkit.dev/skills/room-mapping) |
| [`travel-api-retry-handler`](./skills/travel-api-retry-handler/SKILL.md) | Designs safe error handling for travel supplier APIs: retry classes, Retry-After, backoff, idempotent bookings and partial multi-supplier results. | engineering | 3/3 | [Page](https://travelkit.dev/skills/travel-api-retry-handler) |
| [`travel-mcp-builder`](./skills/travel-mcp-builder/SKILL.md) | Plans and reviews MCP servers over travel APIs: read-only tools first, confirmation-gated bookings, secrets, partial failures. | engineering | 3/3 | [Page](https://travelkit.dev/skills/travel-mcp-builder) |
| [`travel-payment-compliance`](./skills/travel-payment-compliance/SKILL.md) | Audits travel checkout and hotel billing flows for PCI-DSS scope, PSD2/3DS2 exemptions, delayed capture and MIT/no-show chargebacks. | payments, engineering | 3/3 | [Page](https://travelkit.dev/skills/travel-payment-compliance) |
| [`travel-payments-vcc-architect`](./skills/travel-payments-vcc-architect/SKILL.md) | Designs travel payment systems: Merchant of Record vs Pass-Through, single-use Virtual Credit Cards, FX settlement buffers, split payouts and refund risks. | payments, engineering | 3/3 (3 pending) | [Page](https://travelkit.dev/skills/travel-payments-vcc-architect) |
| [`travel-policy-checker`](./skills/travel-policy-checker/SKILL.md) | Checks travel offers against a written company travel policy, clause by clause: compliant, violation, needs approval, unknown or not covered. | engineering | 3/3 | [Page](https://travelkit.dev/skills/travel-policy-checker) |
| [`travel-schema-designer`](./skills/travel-schema-designer/SKILL.md) | Designs and reviews travel data schemas with correct money, local dates vs instants, occupancy, provenance and unknown values. | engineering | 3/3 | [Page](https://travelkit.dev/skills/travel-schema-designer) |
| [`travel-test-generator`](./skills/travel-test-generator/SKILL.md) | Generates edge-case tests and synthetic fixtures for travel code: currencies, DST deadlines, date line, occupancy, partial failures. | engineering | 3/3 | [Page](https://travelkit.dev/skills/travel-test-generator) |

### Example in Action (`travel-test-generator`: Input → Generated Test → Bug Caught)

- **Input:** Free cancellation until `24h before 15:00 local check-in` in `Europe/Berlin` on DST spring-forward day (`2027-03-28`).
- **Generated Test:** Asserts `computeCancellationCutoff("2027-03-28T13:00:00Z", 24, "Europe/Berlin") === "2027-03-27T13:00:00Z"` (`14:00 CET`, 23 wall-clock hours = 24 real hours) and rejects cancellation at `13:30Z`.
- **Bug Caught:** Naive local calendar subtraction (`2027-03-27 15:00 CET = 14:00Z`) grants a free cancellation 1 hour past the supplier's real penalty cutoff.

---

## Repository Structure

```text
travelkitdev/skills/
├── skills/<slug>/
│   ├── SKILL.md           # Agent instructions + YAML frontmatter
│   ├── references/        # Output schemas, lookup tables, rule specs
│   ├── fixtures/          # Realistic travel input test fixtures
│   └── evals/             # YAML eval cases + recorded internal RESULTS.json summaries
├── packs/packs.json       # Curated skill pack definitions
├── evals/summary.json     # Aggregated summary of recorded internal eval runs
├── scripts/validate.mjs   # Structural, frontmatter, eval-version & manifest CI validator
├── .claude-plugin/        # Claude Code plugin & marketplace manifests + icon
├── .codex-plugin/         # OpenAI Codex / Agent Plugins portable manifest
├── CHANGELOG.md           # Version history and skill revision notes
├── SECURITY.md            # Security reporting policy
└── install.sh             # Local shell installer (Bash for --skill/--all; Node.js for --pack)
```

> **Note on Evals:** Every first-party skill publishes its `skills/<slug>/evals/*.yaml` test cases and rubrics so you can inspect or run them with your own model/harness. The `Evals` column reflects 157/157 recorded evaluation scenarios passing across 50 skills (plus 4 pending newly added ISO 4217 minor-unit YAML cases not yet executed through the harness) under TravelKit's documented internal evaluation configuration (`skills/<slug>/evals/RESULTS.json`: mixed LLM-as-judge models `claude-opus-5-5` and `claude-sonnet-4-6`, single run per case, skill injected directly — does not test automatic discovery/triggering across arbitrary clients; raw transcripts are not bundled in this repository).

## Contributing & Ecosystem

- Propose a new travel skill: [Open a Skill Proposal](https://github.com/travelkitdev/community/issues/new?template=skill-proposal.yml)
- Browse MCP servers & Travel APIs: **https://travelkit.dev**
- Contract-Shaped Mock API Sandboxes: [`travelkitdev/mock`](https://github.com/travelkitdev/mock) (`https://travelkit.dev/mock`)
- First-Party MCP Servers: [`travelkitdev/mcp`](https://github.com/travelkitdev/mcp)
- Schemas, Datasets & Integration Starters: [`travelkitdev/examples`](https://github.com/travelkitdev/examples)
- Methodology & catalog docs: **https://travelkit.dev/docs**

## License

MIT — see [`LICENSE`](./LICENSE).
