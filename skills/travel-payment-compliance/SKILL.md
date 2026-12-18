---
name: travel-payment-compliance
description: Audits travel checkout and hotel billing flows for PCI-DSS scope, PSD2/3DS2 exemptions, delayed capture and MIT/no-show chargebacks. Use when designing hotel deposit/balance/no-show billing, PSD2/SCA CIT-to-MIT chaining, or auditing AI travel agents for PAN/CVV exposure.
license: MIT
metadata:
  homepage: "https://travelkit.dev/skills/travel-payment-compliance"
  version: "0.2.2"
---

# Travel payment compliance (PCI, 3DS2 & MIT)

Audits travel checkout and hotel billing flows for PCI-DSS scope, PSD2/3DS2 exemptions, delayed capture and MIT/no-show chargebacks.

## When to use

- Designing hotel delayed-capture, deposit + balance, or no-show billing flows in Europe (PSD2/SCA) and globally.
- Reviewing AI travel agent payment architectures to ensure raw PAN/CVV never touches LLM context.

## When not to use

- Issuing B2B Virtual Credit Cards to settle hotels (use `travel-payments-vcc-architect`).

## Travel Payment Compliance Invariants

1. **Zero PAN/CVV in LLM Context:** Raw card numbers (PAN) and CVV codes MUST NEVER enter prompts, tool arguments, or model logs. Always use hosted checkout redirects or PSP hosted payment fields / iframes with tokenization (SAQ-A — note that tokenization alone without hosted fields or redirects does not qualify for SAQ-A), or network-tokenized agent payment protocols (SPT / ACP / AP2).
2. **CIT → MIT Chaining for Delayed / No-Show Charges:**
   - Capture the initial card-on-file consent during a **Customer-Initiated Transaction (CIT)** with 3DS2/SCA authentication (even a €0 setup intent / verification) and store the **network transaction ID (scheme reference / `network_transaction_id`)**.
   - Execute later balance charges, cancellation penalties, or no-show fees as **Merchant-Initiated Transactions (MIT)** referencing the original CIT network ID and explicit cancellation-policy agreement.
3. **Authorization Expiry Windows:** Standard card pre-authorizations expire quickly (typically 5–10 calendar days depending on network and card-present/CNP channel, often surfaced as ~7 days by PSPs). Lodging, car-rental, and cruise MCCs qualify for extended windows (up to 30 calendar days on Visa and Mastercard, subject to issuer release policies) when the initial pre-auth uses an **estimated authorization** indicator; on Visa, incremental authorizations adjust the held amount but **do not extend** the original 30-day validity window (whereas Mastercard incremental pre-authorizations may extend validity subject to scheme/acquirer rules). Never hold a pre-auth for a booking 60 days out — use a CIT card-on-file vault + MIT capture at check-in/cancellation cutoff, and reverse unused excess authorization within 24 hours of checkout.
4. **Chargeback Evidence:** Log timestamped guest acceptance of exact cancellation/no-show terms, 3DS2 ECI/CAVV, and property check-in/no-show records.

## Reference Fixture

See [`fixtures/sample-case.json`](./fixtures/sample-case.json) for a representative travel checkout and delayed-capture flow specification.

## Output

Return a travel payment compliance audit containing:

1. **Compliance Verdict** (`compliant`, `pci_scope_violation`, `sca_mit_gap`, or `auth_expiry_risk`).
2. **Control-by-Control Audit** covering PAN/CVV isolation from LLM context (SAQ-A hosted fields/redirects + tokenization), CIT 3DS2/SCA capture + `network_transaction_id` storage, MIT delayed/no-show chaining, and authorization expiry windows vs booking lead time.
3. **Chargeback Evidence Checklist** (timestamped cancellation/no-show policy acceptance, ECI/CAVV, property no-show proof).
4. **Remediation Actions & Missing Flow Details** needed to finalize PSP/acquirer configuration.
