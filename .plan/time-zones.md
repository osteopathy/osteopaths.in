# Time zones: audit and plan

Audited 2026-10-03. Nothing here is built unless marked fixed.

## The rule we want

1. **An instant is stored in UTC.** Already true (`timestamp_ms` columns).
2. **A calendar day is a `YYYY-MM-DD` string, never a midnight instant.** A midnight in one zone is a different day in another.
3. **Every appointment time is read and shown in the provider's time zone,** the zone on their profile, because their hours are written in it. One function does the reading: `resolveProviderLocalDateTime(date, time, timezone)`; `parseAppointmentTime` wraps it for typed times.
4. **Server code never uses the server's own zone.** No `getHours`, `getDate`, `setHours` or zone-less `Date.parse` on the server. The app runs in a worker (UTC) in production and dev, and on your Mac (IST) in tests, which hides these bugs.

## What is already right

- The public booking page: slots, availability, notice, daily cap and the confirmation all use the provider's zone.
- Analytics: day and week boundaries use the provider's zone.
- The new start-time list and the cross-Service busy check (they compare instants).
- Daylight saving: `resolveProviderLocalDateTime` handles missing and repeated local times.

## Findings

| # | Where | Problem | Status |
|---|---|---|---|
| 1 | Add and reschedule appointment | A time with no zone was read in the server's zone (UTC), so 09:00 in India became 14:30 | **Fixed** (`b8e66e7`) |
| 2 | Add and reschedule appointment | The picked date went to the server as a midnight instant, so for anyone east of UTC the server saw the previous day | **Fixed** (`5b20091`, sends midday) |
| 3 | Provider app: appointment list filter, payments filter | Day filters use UTC days, not the provider's days. In India, appointments between 00:00 and 05:30 land in the previous day's filter | Open |
| 4 | Provider app: appointment list, client detail, payments | Times are shown in the browser's zone, not the provider's. Correct only while the provider's browser matches their profile zone (wrong when travelling or on a VPN) | Open |
| 5 | Events | Start and end are saved as the browser's midnight, but shown in the event's own zone. If those differ, the event shows on the wrong day | Open |
| 6 | Coupons | Expiry is the browser's midnight instant, which expires the coupon at the start of the chosen day, not the end. **Decided with the user (2026-10-03): a coupon is valid through the end of its expiry day, in the provider's zone.** | Open |
| 7 | Tests | The whole suite passes in any zone (checked under UTC+14 and UTC-8), so it never exercised findings 1 and 2. Nothing guards against a repeat | Open |
| 8 | Profile | Changing a provider's time zone silently reinterprets their weekly hours (stored as clock times). Existing appointments keep their instants. Probably right, but unannounced | Open |
| 9 | Defaults | The fallback zone "Asia/Kolkata" is hard-coded in two places | Minor |

## Proposed fix, in order

1. **Provider-zone filters (3).** Appointment and payment day filters use the provider's day boundaries, as analytics already does.
2. **Provider-zone display (4).** One `formatInProviderZone` helper and a hook that reads the profile zone; use it in the three screens. Show the zone name only when the browser's zone differs.
3. **A real calendar-date field (2, 5, 6).** Add a `calendar-date` form field type that gives a `YYYY-MM-DD` string instead of a `Date`. Move appointments, events and coupons onto it and remove the midday workaround. This removes the whole class of bug at the source.
4. **Guard rails (7).** Run the test suite under a zone far from the provider's, add boundary tests for each fix (a time between 00:00 and 05:30 IST; an event in another zone), and add a check that fails if server code calls `getHours`, `getDate` or `setHours`.
5. **Small clarifications (6, 8, 9).** Coupon expiry becomes end of day in the provider's zone (decided); warn when a time zone change shifts weekly hours; one shared default zone.
