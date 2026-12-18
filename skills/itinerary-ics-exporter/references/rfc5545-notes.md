# RFC 5545 notes for travel exports

Source: RFC 5545, Internet Calendaring and Scheduling Core Object Specification (iCalendar), https://www.rfc-editor.org/rfc/rfc5545 (checked 2026-12-05). Section numbers refer to that RFC.

| Topic         | Rule                                                                                                                                                                         | Section  |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| Line length   | "Lines of text SHOULD NOT be longer than 75 octets, excluding the line break." Long lines are folded with CRLF followed by a single space or tab.                            | 3.1      |
| Line ending   | Content lines are delimited by CRLF.                                                                                                                                         | 3.1      |
| Calendar      | `PRODID` and `VERSION` are required in `VCALENDAR`.                                                                                                                          | 3.4, 3.6 |
| Event         | `DTSTAMP` and `UID` are required in `VEVENT` (when no METHOD is used, DTSTAMP is the last-modified time of the event).                                                       | 3.6.1    |
| TZID          | "An individual VTIMEZONE calendar component MUST be specified for each unique TZID parameter value specified in the iCalendar object."                                       | 3.2.19   |
| UTC           | A date-time with a trailing `Z` is in UTC and needs no VTIMEZONE.                                                                                                            | 3.3.5    |
| All-day       | `DTSTART;VALUE=DATE:…`; DTEND for a VEVENT is the non-inclusive end, so a stay from 10 to 13 June is `DTEND;VALUE=DATE:20270613` if the check-out day should not be covered. | 3.6.1    |
| Text escaping | In TEXT values, `\\` encodes `\`, `\;` encodes `;`, `\,` encodes `,`, and `\n` or `\N` encodes a newline.                                                                    | 3.3.11   |
| Status        | VEVENT status values: `TENTATIVE`, `CONFIRMED`, `CANCELLED`.                                                                                                                 | 3.8.1.11 |
| Sequence      | `SEQUENCE` is the revision number of the event; increment it when the event changes.                                                                                         | 3.8.7.4  |

## Minimal event

```text
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//example.com//itinerary export//EN
BEGIN:VEVENT
UID:QX7RZP-X1412-20270414@example.com
DTSTAMP:20270302T101500Z
SEQUENCE:0
DTSTART:20270414T054000Z
DTEND:20270414T081000Z
SUMMARY:Flight X1 412 LHR → LIS
LOCATION:London Heathrow T5
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR
```

(Each line ends with CRLF in the real file.)
