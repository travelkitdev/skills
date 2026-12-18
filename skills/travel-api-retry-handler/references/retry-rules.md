# Retry rules

Sources (checked 2026-12-05):

- RFC 9110, HTTP Semantics, https://www.rfc-editor.org/rfc/rfc9110 - §9.2.2 Idempotent Methods, §10.2.3 Retry-After.
- RFC 6585, Additional HTTP Status Codes, https://www.rfc-editor.org/rfc/rfc6585 - §4 429 Too Many Requests.

## What the RFCs say

- **Idempotent methods** (RFC 9110 §9.2.2): PUT, DELETE and the safe methods (GET, HEAD, OPTIONS, TRACE) are idempotent. "A client SHOULD NOT automatically retry a request with a non-idempotent method unless it has some means to know that the request semantics are actually idempotent, regardless of the method, or some means to detect that the original request was never applied." Note that a supplier may implement a "cancel" or "book" endpoint with any method; idempotency is about the supplier's documented semantics, not only the method name.
- **Retry-After** (RFC 9110 §10.2.3): "can be either an HTTP-date or a number of seconds to delay after receiving the response", e.g. `Retry-After: Fri, 31 Dec 1999 23:59:59 GMT` or `Retry-After: 120` (2 minutes). It is used with 503 and 3xx in RFC 9110, and with 429 per RFC 6585 §4.
- **429** (RFC 6585 §4): the user has sent too many requests in a given amount of time; the response may include a Retry-After header.

## Idempotency keys

There is no single standard all suppliers follow. Use an idempotency key only when the supplier documents it, and follow its documented header name, key format and retention window. Reuse the same key with the same payload for every retry of one logical operation; never generate a new key per attempt.

## Backoff

- Exponential backoff with full jitter: `wait = random(0, min(cap, base × 2^attempt))`, never less than any Retry-After value.
- Defaults are your choice, not the supplier's; make `base`, `cap`, `max_attempts` and the overall deadline configurable and say so.

## Classification table template

| Operation      | Method | State-changing | Idempotency documented | Timeout after send              | 429/503                                    | 4xx validation | Business error |
| -------------- | ------ | -------------- | ---------------------- | ------------------------------- | ------------------------------------------ | -------------- | -------------- |
| search         | POST   | no             | n/a                    | retry                           | retry after wait                           | stop           | new search     |
| create booking | POST   | yes            | yes/no (cite)          | retry with same key / reconcile | retry with same key after wait / reconcile | stop           | user action    |
