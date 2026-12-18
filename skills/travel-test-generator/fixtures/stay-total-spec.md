# Spec: computeStayTotal (fictional)

```ts
type Money = { amount: string; currency: string }; // decimal string, ISO 4217
function computeStayTotal(nightly: Array<{ date: string; price: Money }>): Money;
```

- Returns the sum of all nightly prices.
- All prices must share one currency; otherwise throws `CurrencyMismatchError`.
- An empty array throws `EmptyStayError`.
- The result uses the currency's standard number of minor units.
