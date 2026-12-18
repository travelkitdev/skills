# Contributing to TravelKit Agent Skills

Thank you for contributing! This repository follows the organization-wide [TravelKit Contributing Guide](https://github.com/travelkitdev/.github/blob/main/CONTRIBUTING.md) and [Code of Conduct](https://github.com/travelkitdev/.github/blob/main/CODE_OF_CONDUCT.md).

## Proposing or Editing a Skill

1. Follow the [Agent Skills specification](https://agentskills.io/specification): each skill lives under `skills/<slug>/SKILL.md` with valid YAML frontmatter (`name` matching folder slug, `description` with clear `Use when ...` trigger cues, `license: MIT`, `metadata.version`).
2. Developer skills must include at least one realistic sample fixture under `fixtures/` (used by `evals/` cases and, where helpful, linked from `SKILL.md`).
3. Include at least 3 YAML evaluation cases under `evals/` covering edge cases, missing inputs, and safety guardrails.
4. Keep relative links inside the skill folder and avoid embedding live secrets or PII.
5. For new skill proposals before writing code, open a [Skill Proposal](https://github.com/travelkitdev/community/issues/new?template=skill-proposal.yml) in `travelkitdev/community`.
