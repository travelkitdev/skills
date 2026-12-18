# Travel MCP server checklist

- [ ] Every tool is classified as read or effectful. Effectful tools are separate, confirmed and idempotent.
- [ ] No tool accepts a raw URL, path, header or credential.
- [ ] Dates, occupancy (child ages) and currency are validated before any outbound call.
- [ ] Outputs include supplier, retrieved_at, currency and a price breakdown. Unknowns are null.
- [ ] Multi-supplier results report per-supplier errors (partial success).
- [ ] Timeouts on all outbound calls. Retries only on idempotent reads, with backoff and a cap.
- [ ] Rate-limit errors are surfaced as retryable with a hint, not swallowed.
- [ ] Secrets come from the environment or a secret store. Logs are redacted (keys, guest PII).
- [ ] Supplier free text is returned as delimited data and never interpreted.
- [ ] The provider's terms are checked for AI-agent use and redistribution.
- [ ] Contract tests run against mocks. Live tests are opt-in only.
