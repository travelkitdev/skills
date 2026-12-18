// Synthetic client code for testing. "Example Stays API" is fictional.
import { randomUUID } from "node:crypto";

const BASE = "https://api.example.com/v2";

async function withRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (e) {
      lastError = e;
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw lastError;
}

export async function createBooking(input: {
  rateKey: string;
  guest: { firstName: string; lastName: string; email: string };
  clientReference: string;
}) {
  return withRetry(async () => {
    const res = await fetch(`${BASE}/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.STAYS_TOKEN}`,
        "Idempotency-Key": randomUUID(),
      },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  });
}

// Incident 2027-03-14: a guest was charged for two identical bookings. Logs show attempt 1
// timed out after 10 s, attempt 2 returned 201. The supplier's dashboard shows two bookings
// with the same clientReference, created 11 s apart.
