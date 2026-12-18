# Output schema

```jsonc
{
  "rules": [
    {
      "clause": "1.4",
      "scope": "flight | hotel | car | rail | all",
      "requirement": "Book at least 14 days before departure",
      "consequence": "needs_approval: manager | not_allowed | …",
      "source_text": "exact quote",
    },
  ],
  "offers": [
    {
      "offer_id": "F-A",
      "facts": [
        { "name": "days_in_advance", "value": "10", "source_field": "booking_date, departure" },
      ],
      "checks": [
        {
          "clause": "1.4",
          "verdict": "compliant | violation | needs_approval | unknown | not_covered",
          "approver": "manager | null",
          "computation": "2027-04-10 → 2027-04-20 = 10 days; 10 < 14 | null",
          "reason": "…",
        },
      ],
      "overall": "compliant | violation | needs_approval | unknown | not_covered",
      "approvals_needed": ["manager"],
    },
  ],
  "open_questions": ["…"],
}
```

`overall` is the most severe verdict in this order: `violation` > `needs_approval` > `unknown` > `not_covered` > `compliant`.
