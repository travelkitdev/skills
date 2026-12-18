# Money rules

- **Decimal strings plus ISO 4217 code**: "1234.50 EUR". The ISO 4217 list is published by ISO (<https://www.iso.org/iso-4217-currency-codes.html>); minor units differ by currency (for example JPY amounts are whole yen).
- **Line total** = amount x quantity, computed in the line's currency, then rounded half-up to the currency's minor units unless the traveller asks for another mode; say which.
- **Conversion** needs a rate with direction, source and date: "1 EUR = 0.8600 GBP (traveller's bank, 2027-01-10)". Converted amount = amount x rate, rounded once at the end. Show both the original and the converted amount.
- **No remembered rates.** Without a rate, total each currency separately and say the grand total needs a rate.
- **Sum check**: category subtotals must add up to the grand total exactly; show the check.
- **Percentages** (contingency): contingency = base x percentage; say which lines form the base.

## Worked example (format to follow)

| Item         | Basis               | Amount    | Line total | Status  | Source                           |
| ------------ | ------------------- | --------- | ---------- | ------- | -------------------------------- |
| Hotel Lisbon | 4 nights x 1 room   | 95.00 EUR | 380.00 EUR | quoted  | Hotel quote, 2027-01-10          |
| City tax     | 4 nights x 2 adults | unknown   | unknown    | unknown | Check with the hotel or the city |

Known subtotal: 380.00 EUR plus one unknown line, so the subtotal is a lower bound.
