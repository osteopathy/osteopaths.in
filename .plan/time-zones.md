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
| 2 | Date fields (appointments, events, coupons) | The browser's date input gives a Date at **UTC** midnight, not local midnight (an earlier version of this note said otherwise). Reading it with local getters is right in one zone and a day out in another, and the midday workaround added in `5b20091` would have sent the wrong day from a browser west of UTC | **Fixed** (`46bf90f`: a `calendar-date` field returns a plain `YYYY-MM-DD` string; the workaround is gone) |
| 3 | Provider app: appointment list filter, payments filter | Day filters used UTC days, not the provider's days. In India, appointments between 00:00 and 05:30 landed in the previous day's filter | **Fixed** (`b5f0d61`, `dayRangeInZone`) |
| 4 | Provider app: appointment list, client detail, payments | Times are shown in the browser's zone, not the provider's. Correct only while the provider's browser matches their profile zone (wrong when travelling or on a VPN) | **Fixed** (`b5f0d61`: shown on the provider's clock, with the zone name only when the browser is elsewhere) |
| 5 | Events | Start and end are saved as the browser's midnight, but shown in the event's own zone. If those differ, the event shows on the wrong day. A single-day event was also impossible (start equalled end) | **Fixed** (`46bf90f`: an event runs from the start of its first day to the end of its last, in its own zone) |
| 6 | Coupons | Expiry is the browser's midnight instant, which expires the coupon at the start of the chosen day, not the end. **Decided with the user (2026-10-03): a coupon is valid through the end of its expiry day, in the provider's zone.** | **Fixed** (`46bf90f`) |
| 7 | Tests | The whole suite passes in any zone (checked under UTC+14 and UTC-8), so it never exercised findings 1 and 2. Nothing guards against a repeat | **Fixed**: tests now run in UTC+14, and a test fails if server code calls a local-zone date method |
| 8 | Profile | Changing a provider's time zone silently reinterprets their weekly hours (stored as clock times). Existing appointments keep their instants. Probably right, but unannounced | Open |
| 9 | Defaults | The fallback zone "Asia/Kolkata" is hard-coded in two places | Minor |

## Proposed fix, in order

1. **Provider-zone filters (3).** Appointment and payment day filters use the provider's day boundaries, as analytics already does.
2. **Provider-zone display (4).** One `formatInProviderZone` helper and a hook that reads the profile zone; use it in the three screens. Show the zone name only when the browser's zone differs.
3. **A real calendar-date field (2, 5, 6).** Add a `calendar-date` form field type that gives a `YYYY-MM-DD` string instead of a `Date`. Move appointments, events and coupons onto it and remove the midday workaround. This removes the whole class of bug at the source.
4. **Guard rails (7).** Run the test suite under a zone far from the provider's, add boundary tests for each fix (a time between 00:00 and 05:30 IST; an event in another zone), and add a check that fails if server code calls `getHours`, `getDate` or `setHours`.
5. **Small clarifications (6, 8, 9).** Coupon expiry becomes end of day in the provider's zone (decided); warn when a time zone change shifts weekly hours; one shared default zone.

## Built on 2026-10-03

- `calendar-date` form field (a plain `YYYY-MM-DD` string) used by appointments, events and coupons.
- `src/features/osteopathy/calendar-date.ts`: `calendarDateInZone`, `startOfDayInZone`, `endOfDayInZone`, `addDaysToCalendarDate`, `dayRangeInZone`, `isValidTimezone`.
- Provider-zone day filters for appointments and payments; provider-zone display in the appointment list, client detail and payments.
- Guard rails: `vitest.config.ts` sets `TZ=Pacific/Kiritimati`; `src/no-server-zone-reads.test.ts` scans server files for `getHours`, `getDate`, `setHours`, `toLocale*String` and the like.

## Still open

- Finding 8: tell a provider when changing their time zone shifts what their weekly hours mean.
- Finding 9: one shared default zone instead of "Asia/Kolkata" in two places.
- Credential issue and expiry dates still use the old `date` field. They are display-only today, so they were left alone.
- Not tried in a browser: the new date field, the start-time list, event and coupon forms, and the zone-aware displays.
