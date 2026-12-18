# Changelog

All notable changes to `travelkitdev/skills` (first-party travel agent & engineering skills, curated packs, installer, and plugin manifests) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.0] - 2026-12-15

### Added
- 50 first-party MIT-licensed travel domain and engineering skills (`skills/`) following the Agent Skills standard (`agentskills.io`), with published YAML eval cases (`skills/<slug>/evals/*.yaml`) and recorded internal eval results (`skills/<slug>/evals/RESULTS.json`, aggregated in `evals/summary.json`, 150 recorded scenarios passing under the documented same-model evaluation setup).
- 8 curated skill packs (`packs/packs.json`).
- Claude Code plugin & marketplace manifests (`.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `.claude-plugin/icon.png`) and portable OpenAI Codex manifest (`.codex-plugin/plugin.json`).
- Local Bash installer (`install.sh`) with path-traversal protection, missing-pack-member warnings, and CI validation.

### Changed (Individual Skill Revisions to `0.1.1`–`0.2.2`)
- 24 skills were revised to individual patch/minor versions (`0.1.1`–`0.2.2`) during pre-launch hardening and evaluation refinement (`acriss-car-code-normalizer`, `ari-reconciliation`, `baggage-rules-checker`, `carbon-estimate-helper`, `child-policy-quote-checker`, `coastal-forecast-brief`, `connection-time-checker`, `cruise-itinerary-comparator`, `eu261-shy-yolcu-claims`, `gtfs-realtime-reconciler`, `hotel-offer-equivalence`, `hotel-price-accuracy-triage`, `loyalty-points-value-checker`, `metasearch-caching-architect`, `multi-city-stopover-optimizer`, `ndc-offer-order-designer`, `octo-standard-integrator`, `package-component-matcher`, `rail-trip-planner`, `schengen-90-180-calculator`, `travel-payment-compliance`, `travel-policy-checker`, `travel-test-generator`, `trip-planner`).
