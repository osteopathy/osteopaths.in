---
type: grilling
blocked_by: [03, 04, 05]
claimed_by:
---
# Define the Multi-Location Booking Handoff and Acceptance

## Question

What end-to-end scenarios and ownership boundaries must the provider settings, public profile Appointment form, Booking request validation, and existing booking-policy enforcement satisfy before implementation can begin?

## Done when

The decision provides a dependency-ordered handoff checklist covering the Ahmedabad/Surat/Bharuch/Vadodara weekly pattern, location-filtered Offerings, date overrides, snapshots, authorization, and compatibility with existing availability and booking policies.

## Answer

The implementation handoff is dependency-ordered:

1. Migrate persistence for Practice locations, location-aware weekly/date-specific Schedule windows, per-location Offering enablement, Appointment location references, terminal snapshots, and impact-alert records.
2. Extend shared availability and booking validation while preserving provider-local timezone/DST, same-day, overlap, advance, notice, daily-limit, reserving-status, and stale-submission rules. Include the contract-preserving fixes for unlimited advance, 15-minute minimum-notice validation, and the unlimited daily-cap default.
3. Extend provider settings for the Single/Multiple mode, primary location, reusable locations, weekly/date-specific windows, Offering enablement, deactivation reassignment, and non-blocking impact warnings.
4. Extend public, provider-created, and rescheduled Appointment flows with location and required Offering selection, live-reference behavior, disablement rules, duration recalculation/conflict flags, and persistent in-app provider-only alerts.
5. Add domain/server automated coverage and UI verification for the acceptance matrix.

Existing providers automatically start in `Single location`; their current provider address becomes the primary Practice location, existing Offerings are enabled there, and existing Appointments are backfilled to that primary location. Existing providers may opt into Multiple locations later. Existing Appointment Offering references and lifecycle behavior remain valid.

Acceptance must cover: Single mode; the Ahmedabad/Surat/Bharuch/Vadodara weekly pattern; split and date-specific replacement windows; closures and temporary location changes; explicit per-location Offerings; stale public submissions; provider-created and rescheduled Appointments; location deactivation and primary reassignment; active edits and persistent in-app alerts; Offering duration changes and flagged conflicts; Offering disablement; terminal snapshots; migration; timezone/DST; overlap; and all existing booking policies. Alerts do not depend on email, WhatsApp, or a future notification inbox.
