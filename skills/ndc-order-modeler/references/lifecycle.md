# Offer and order lifecycle notes

Source: IATA Enhanced and Simplified Distribution (NDC) Implementation Guide, schema version 21.3, published at https://guides.developer.iata.org/ (checked 2026-12-05). Later versions exist (IATA's NDC page refers to 24.1); element names and flows can differ by version and by airline. Always confirm against the guide the airline names.

## Messages (21.3 names)

| Step           | Message pair                  | What the guide says it does                                                                                                                                                                    |
| -------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shop           | AirShopping                   | Returns offers for a shopping request.                                                                                                                                                         |
| Price          | OfferPrice                    | Returns a final pricing for a selected offer; may first return applicable à la carte ancillary services.                                                                                       |
| Seats / extras | SeatAvailability, ServiceList | Seat map data with fees; list of applicable ancillary services.                                                                                                                                |
| Create         | OrderCreate → OrderView       | Requests creation of an order from a selected offer, with full passenger information; payment may or may not be included. OrderView returns up-to-date order contents, time limits and status. |
| Retrieve       | OrderRetrieve → OrderView     | Retrieves one order by a distinct criterion (order ID, booking reloc, document number); it is not a search.                                                                                    |
| Reshop         | OrderReshop                   | Returns new offers in the context of an existing order, with any additional collection or refund due.                                                                                          |
| Change         | OrderChange → OrderView       | Modifies an order by naming which order items to change and which offer items replace them.                                                                                                    |
| Notify         | OrderChangeNotif              | Unsolicited notice of a voluntary or involuntary change.                                                                                                                                       |
| Cancel         | OrderCancel                   | Cancels an order.                                                                                                                                                                              |

## Time limits (as the guide defines them)

- **Offer expiry time limit** (`OfferExpirationTimeLimitDateTime`, offer level): how long an offer persists for use in later transactions. On expiry the offer is no longer retrievable and shopping must begin again. Its presence does not guarantee price or inventory. When it expires, any other time limit also expires unless an order has been created.
- **Price guarantee time limit** (`PriceGuaranteeTimeLimitDateTime`, offer item level): how long the item's price is guaranteed. Without it, the price is not guaranteed. On expiry, shop again or reprice (which gives a new offer). If it extends beyond order creation, the remaining time carries into the order item. A price guarantee does not guarantee inventory.
- **Payment time limit** (`PaymentTimeLimitDuration` or `PaymentTimeLimitDateTime`, offer item level): the time after order creation by which payment commitment is required, or a fixed date-time. A duration of zero means instant payment at order creation. No value means no advice has been given. Since 19.1 the ticketing time limit was removed; airlines express it as a payment time limit.

Date-times carry a UTC offset (e.g. `2027-04-01T10:30:00+02:00`); durations use ISO 8601 (`PT48H`).

## Model checklist

- Offer: `offer_id`, `owner`, `expires_at` (instant), `items[]`.
- Offer item: `offer_item_id`, `passenger_refs[]`, `services[]`, `price {base, taxes, total, currency}`, `price_guaranteed_until` (instant | null), `payment_time_limit {duration | date_time | null}`.
- Order: `order_id`, `owner`, `created_at`, `status`, `items[]`, `your_reference`.
- Order item: `order_item_id`, `from_offer_item_id`, `passenger_refs[]`, `services[]`, `price`, `status`, `payment_due_at` (instant computed from created_at + duration, or the fixed date-time, or null).
