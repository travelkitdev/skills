---
name: metasearch-caching-architect
description: Designs compliant travel metasearch caching, look-to-book budgeting and provider ToS enforcement (live vs cached endpoints). Use when architecting flight or hotel metasearch pipelines, price alerts, or auditing whether polling violates supplier Terms of Service.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/metasearch-caching-architect"
  version: "0.2.0"
---

# Metasearch caching & ToS architect

Designs compliant travel metasearch caching, look-to-book budgeting and provider ToS enforcement (live vs cached endpoints).

## When to use

- Architecting flight or hotel metasearch pipelines, price alerts, or multi-supplier search aggregators.
- Auditing whether scheduled background polling violates an API's user-initiated search rules.

## When not to use

- Implementing HTTP client retry/backoff logic alone (use `travel-api-retry-handler`).

## Metasearch Caching & ToS Guardrails

1. **Respect User-Initiated Search Rules:** Never wire a live search endpoint whose Terms require a direct human user query (e.g., Aviasales Live Flight Search API) into a background price-alert cron or automated scraper. Use designated **cached data/trends endpoints** for discovery/alerts, and keep live search strictly user-triggered.
2. **Respect No-Mixing / Display Rules:** Check whether a partner API prohibits mixing its results with competing metasearch feeds in the same result list. Store allowed workflow flags **per API product**, never per company.
3. **Three-Tier TTL Architecture:**
   - **Static content** (hotels, airports, room descriptions): 24h–7d cache.
   - **Indicative calendar / price trends** (where caching is allowed): 15m–6h TTL with explicit `as_of` timestamp.
   - **Bookable live offers:** Zero/very-short TTL (≤ 2–5 min) + mandatory live reprice before booking.
4. **Look-to-Book (L2B) Protection:** Block bots/crawlers before live supplier fan-out, deduplicate identical in-flight searches (singleflight), and prune low-converting suppliers on high-volume unauthenticated routes.

## Reference Fixture

See [`fixtures/sample-case.json`](./fixtures/sample-case.json) for a representative metasearch endpoint and cache-architecture review input.

## Output

Return a metasearch caching and ToS compliance audit containing:

1. **Compliance Verdict** (`compliant`, `tos_violation_blocked`, or `needs_endpoint_split`) per API product.
2. **Endpoint & TTL Architecture Matrix** mapping each workflow (discovery, alerts, live search, booking reprice) to allowed endpoint type, cache TTL, and mandatory `as_of` freshness requirements.
3. **Look-to-Book (L2B) & Display Controls** (bot filtering, singleflight deduplication, no-mixing display rules, and low-converting supplier pruning).
4. **Missing Contract Terms & Next Checks** (e.g., supplier-specific max cache TTL or L2B ratio caps).
