// Synthetic aggregator code for testing. Suppliers A and B are fictional.
// Supplier A docs (excerpt): "Search is limited to 10 requests per second per API key; 429 includes Retry-After."
// Supplier B: no documentation available to us yet.
type Offer = { supplier: "A" | "B"; id: string; total: string; currency: string };

declare function searchSupplierA(q: SearchQuery): Promise<Offer[]>;
declare function searchSupplierB(q: SearchQuery): Promise<Offer[]>;
type SearchQuery = { from: string; to: string; date: string; adults: number };

export async function searchAll(q: SearchQuery): Promise<Offer[]> {
  const [a, b] = await Promise.all([searchSupplierA(q), searchSupplierB(q)]);
  return [...a, ...b];
}

// Production log 2027-05-02 14:03:11Z: searchSupplierB rejected with "HTTP 503" (no Retry-After header);
// searchAll threw and the user saw "No flights found" although supplier A had returned 37 offers.
