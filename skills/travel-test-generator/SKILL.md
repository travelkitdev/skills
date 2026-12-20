---
name: travel-test-generator
description: Generates test cases and synthetic fixtures for travel software — prices and currencies, stay dates, cancellation deadlines across DST, flight times across time zones and the date line, occupancy and partial supplier failures — with concrete expected values. Use when writing or reviewing tests for booking, pricing, search or itinerary code.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/travel-test-generator"
  version: "0.2.0"
---

# Travel test generator

Write tests that find the bugs travel code actually has. Happy-path tests rarely fail. Travel code fails at the edges listed in [the edge-case catalogue](references/edge-cases.md). Generate concrete, deterministic cases with exact expected values, and use synthetic data that is clearly fictional.

## When to use

- Writing unit or integration tests for pricing, availability, booking, cancellation or itinerary logic.
- Reviewing a test suite for missing edge cases.

## Workflow

1. **Read the spec or code under test.** List its inputs, outputs and stated rules. Where the spec is silent (rounding mode, boundary inclusivity, time zone), list those as **open questions**. Don't silently pick an answer and encode it in a test.
2. **Select the relevant categories** from the edge-case catalogue, and explain why each one applies.
3. **Write the cases.** For each case, include: name, inputs, expected output (exact values), and the rule it checks. Compute expected values by hand and show the arithmetic for money and dates.
4. **Write the fixtures:**
   - synthetic, deterministic and clearly fictional (e.g. `example.com` domains, "fictional" property names)
   - no real guest PII
   - no live API calls
   - time pinned with a fake clock
5. **Write the failure-path tests** for every input the spec calls invalid (e.g. "must be positive" → an arrival instant before or equal to the departure instant). If the spec doesn't define how the failure is reported, still write a complete, runnable test with a concrete assertion on the error: assume the most likely contract (for example, it throws a `RangeError` whose message names the problem), mark the assumption in a comment next to the assertion, and add it to the open questions so it is a one-line change once answered.
6. **Output the tests** in the project's framework (ask if unknown; default to the language's standard runner), plus the list of open questions.

## Rules

- **Never compute an expected value with the same code you are testing.** Derive it independently.
- **Money assertions** use decimal or minor-unit comparisons, never float equality.
- **Dates:** pin the clock and the time zone explicitly in every date-dependent test (an IANA zone, not "local").
- **Supplier rules** (child age cut-offs, tax rules) are inputs to the test, not facts you assume.
- **Every failure-path test** asserts on the error shape (type, code or message pattern), not only on "throws".
- **No placeholder tests.** Never leave a failure-path test as `todo`, `skip`, `it.todo` or an empty body because the error shape is unspecified. Assert an explicitly labelled assumed shape instead (see step 5). An open question explains an assertion; it never replaces one.

## Inline Example (Input → Generated Test → Bug Caught)

- **Input rule:** Hotel stay in `Europe/Berlin` with free cancellation until `24 hours before 15:00 local check-in` on DST spring-forward weekend (`2027-03-28`, when clocks skip `02:00 → 03:00`).
- **Generated deterministic test (Vitest / Node test):**
  ```ts
  it("computes free-cancellation cutoff across Europe/Berlin DST transition", () => {
    // 2027-03-28 15:00 CEST (UTC+2) = 13:00Z; 24h earlier is 2027-03-27 14:00 CET (UTC+1) = 13:00Z
    const checkInUtc = "2027-03-28T13:00:00Z";
    const cutoff = computeCancellationCutoff({ checkInUtc, freeHoursBefore: 24, tz: "Europe/Berlin" });
    expect(cutoff.utcIso).toBe("2027-03-27T13:00:00Z"); // 23 wall-clock hours = 24 real hours
    expect(isRefundable(cutoff, "2027-03-27T13:30:00Z")).toBe(false);
  });
  ```
- **Bug caught:** Naive code subtracting 1 calendar day in local wall time (`2027-03-27 15:00 CET = 14:00Z`) grants a free cancellation 1 hour after the supplier's actual penalty deadline, causing an unrecoverable chargeback.

## Output

The test file(s), the fixture file(s), and a short table: case → category → rule. End with the open questions.
