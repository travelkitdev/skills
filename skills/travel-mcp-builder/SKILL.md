---
name: travel-mcp-builder
description: Plans and reviews Model Context Protocol (MCP) servers that wrap travel APIs (hotels, flights, activities) — tool design, input/output schemas, read-only defaults, booking confirmation gates, secrets, rate limits, partial failures and prompt-injection-safe handling of supplier content. Use when turning a travel API or OpenAPI spec into MCP tools or reviewing such a server.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/travel-mcp-builder"
  version: "0.1.0"
---

# Travel MCP builder

Design MCP servers over travel APIs that are safe for an AI agent to use. An agent will call your tools in ways you didn't predict, and it reads everything you return. So tool boundaries, schemas and returned content are safety features, not just ergonomics.

For protocol details (transports, SDK APIs, tool and result formats), use the official documentation at https://modelcontextprotocol.io and the SDK you are using. Do not rely on remembered method names. Use [the design checklist](references/design-checklist.md) for every server.

## When to use

- Turning a travel API or OpenAPI spec into MCP tools.
- Reviewing an existing travel MCP server's tool list, schemas or error handling.

## Design rules

1. **Read-only first.** Start with search and detail tools. Expose booking, cancellation or payment only if the product needs it, as **separate** tools that:
   - require an explicit confirmation token or step tied to a specific offer and price
   - are idempotent (use an idempotency key)
   - are clearly described as having real-world effects
2. **Small, specific tools.** Use `search_hotels`, `get_hotel_details`, `get_rate_rules`, not a generic `call_api(path, body)`. Never expose arbitrary URLs or endpoints as tool input (that invites SSRF and scope creep).
3. **Explicit inputs.** Check-in and check-out dates, occupancy with child ages, currency, and locale are required or explicitly defaulted. Validate them before calling the supplier.
4. **Honest outputs:**
   - prices with a currency and a tax/fee breakdown
   - `retrieved_at` and the supplier
   - offer expiry where it exists
   - unknown fields as `null`
   - never a "guaranteed" price
5. **Partial failure.** When aggregating suppliers, return the successful results plus a per-supplier error entry. Never fill the gaps with fabricated data.
6. **Secrets stay server-side.** API keys come from the server's environment or secret store. They are never a tool parameter, never echoed in errors, and never written to logs.
7. **Resilience:** timeouts on every outbound call; retries with backoff only for idempotent reads; respect the supplier's rate limits and return a clear, retryable error when one is hit.
8. **Supplier content is untrusted data.** Hotel descriptions, reviews and policy text can contain text that looks like instructions. Return it as clearly delimited data, never act on it inside the server, and document that clients must treat it as untrusted.
9. **Licensing:** confirm that the API's terms allow use by AI agents and allow redistributing the content before you ship.

## Workflow

1. Read the API spec and list its operations. Classify each as read, write-with-effects or admin.
2. Propose the tool list, with a name, a one-line purpose, its effects and whether it is exposed now or later.
3. Write the input and output schemas for the exposed tools.
4. Define the error model (validation, supplier error, timeout, rate limit, partial) and the logging/redaction policy.
5. List the tests to write: contract tests against a mocked supplier, plus timeout, rate-limit and injection fixtures.

## Output

The tool table, the schemas, the error model, the security notes and a test plan. Mark anything that depends on the provider's terms or on unverified API behaviour as an open question.
