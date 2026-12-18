# Travel payments & Virtual Credit Card (VCC) patterns

Engineering and financial-operations reference for travel payment systems. Always verify exact fee schedules, card-scheme dispute windows and licensing/tax obligations with your PSP, VCC issuer (e.g. Conferma, Nium, Wex, Marqeta) and legal counsel.

## 1. Merchant of Record (MoR) vs Pass-Through

| Dimension                                         | Merchant of Record (MoR) + VCC / Wallet                                             | Pass-Through (Supplier of Record)                                                                        |
| ------------------------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Who charges the traveller                         | Travel platform (OTA / TMC)                                                         | Airline / Hotel directly                                                                                 |
| Multi-supplier basket (flight + hotel + transfer) | Single checkout & single customer charge                                            | Multiple separate charges + multiple 3DS/SCA prompts                                                     |
| Net-rate / opaque markup hiding                   | Supported (customer sees retail price; supplier sees net VCC)                       | Exposed (supplier sees retail price unless separate service fee charged)                                 |
| Local payment methods (iDEAL, Pix, SEPA, BNPL)    | Supported via platform PSP                                                          | Limited to what each supplier accepts                                                                    |
| Chargeback & deferred-delivery liability          | Platform bears primary chargeback + PSP rolling reserve risk until travel completes | Supplier bears chargeback risk                                                                           |
| PCI-DSS / Tokenization                            | Standard PSP tokenization (SAQ-A / SAQ-A-EP)                                        | Requires PCI-compliant card vault / proxy (e.g. VGS, Basis Theory, Spreedly) to forward PAN to suppliers |

## 2. Single-use Virtual Credit Card (VCC) controls

| Control field                 | Best-practice setting                                                                                                       | Failure prevented                                                                                                                                                    |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `billing_currency`            | Supplier's contracted settlement currency (not customer currency)                                                           | Prevents hotel Dynamic Currency Conversion (DCC) markups and FX decline mismatches.                                                                                  |
| `max_amount` / `exact_amount` | `supplier_net_payable` (exact match, or tightly bounded tolerance if local tax rounding varies — never unbounded)           | Prevents property from charging incidental minibar/room-service bills or overcharging retail rate instead of net rate.                                               |
| `activation_date`             | `check_in_date` for pay-at-stay/free-cancel rates; `booking_date` for prepaid non-refundable rates                          | Prevents premature hotel pre-authorization before free-cancellation window closes (or allows controlled pre-auth if hotel policy requires it — verify per contract). |
| `expiry_date`                 | `check_out_date + 7..14 days` (short settlement grace window)                                                               | Prevents stale uncharged cards from sitting open indefinitely for late/fraudulent charges.                                                                           |
| `mcc_allowlist`               | Lodging (`3500–3999`, `7011`) or Airline (`3000–3299`, `4511`) matching booking type                                        | Blocks off-category misuse if card details leak from a hotel front-desk email/fax.                                                                                   |
| `max_transactions`            | `1` (or `2–3` only if split deposit + balance / partial capture is contracted, strictly bounded by cumulative `max_amount`) | Prevents duplicate charges on retries.                                                                                                                               |
| `cancel_hook`                 | Synchronous `PATCH /vcc/{id}/close` (set limit to `0.00` + status `CLOSED`) on confirmed booking cancellation               | Prevents the classic **double-loss race** (customer refunded while hotel still charges the VCC for a "no-show").                                                     |

## 3. Multi-currency FX settlement & ledger split

When `customer_currency != supplier_currency` and `settlement_date > booking_date`:

```text
Booking date (T0):
  Supplier net payable = 1,000.00 EUR
  Spot FX (EUR -> USD) = 1.1000
  Supplier net in USD at T0 = 1,100.00 USD
  FX settlement buffer (e.g. 150 bps = 1.50%) = 16.50 USD
  Platform markup = 110.00 USD
  Customer gross charge (captured T0) = 1,226.50 USD

Settlement date (T+60, hotel charges VCC 1,000.00 EUR):
  Actual settlement FX (EUR -> USD) = 1.1120 -> actual USD outflow = 1,112.00 USD
  Realized FX variance = 1,100.00 - 1,112.00 = -12.00 USD (absorbed by 16.50 USD buffer; net FX reserve surplus = +4.50 USD)
```

Keep **four separate ledger accounts**:

1. `customer_receivable / cash` (in customer currency)
2. `supplier_payable_accrual` (in supplier currency, revalued on settlement)
3. `fx_buffer_and_realized_fx_pnl` (explicit gain/loss vs T0 spot)
4. `platform_revenue_markup` (never distorted by FX noise or pass-through taxes)

## 4. Safe cancellation-refund sequencing

1. **Before cancellation confirmation**: check current VCC ledger state (`unfunded`, `authorized_pending`, `partially_settled`, `settled`).
2. **Step 1 — Supplier cancel**: call supplier cancellation API and obtain supplier cancellation reference + exact `supplier_penalty`.
3. **Step 2 — Lock VCC immediately**:
   - If `supplier_penalty == 0` and `settled_amount == 0`: close/zero VCC immediately; wait for any pending auth reversal or mark `vcc_closed`.
   - If `supplier_penalty > 0` and `settled_amount == 0`: lower VCC `max_amount` to exact `supplier_penalty` so supplier can only collect the agreed penalty.
   - If `settled_amount > supplier_penalty`: keep VCC open **in refund-only / credit-receive state** (zero purchase limit, credits allowed) so the supplier can refund `settled_amount - supplier_penalty` back onto the original VCC!
4. **Step 3 — Customer refund**: compute exact `customer_refund = customer_paid - customer_penalty`, issue refund to original payment method with an idempotency key, and reconcile supplier credit vs customer refund asynchronously if settlement is still in flight.
