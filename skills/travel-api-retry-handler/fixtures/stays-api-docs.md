# Example Stays API v2 - excerpt (fictional supplier documentation for testing)

## POST /bookings

Creates a booking from a `rateKey`. Charges the card on file.

- **Idempotency:** send an `Idempotency-Key` header (any unique string up to 64 characters). If a request with the same key and the same body is received within 24 hours, the original response is returned and no new booking is created. A request with the same key and a different body returns `422 IDEMPOTENCY_MISMATCH`.
- **Errors:**
  - `409 RATE_CHANGED` - the rate is no longer available at this price. Search again.
  - `422 VALIDATION_ERROR` - the request body is invalid.
  - `503 SERVICE_UNAVAILABLE` - may include `Retry-After`.

## GET /bookings?clientReference={ref}

Returns bookings created with the given `clientReference` in the last 30 days.

## Rate limits

Not documented in this excerpt.
