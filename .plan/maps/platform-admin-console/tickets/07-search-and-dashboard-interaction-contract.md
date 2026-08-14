---
type: prototype
blocked_by: [02, 04, 05]
---
# Shape Search and Dashboard Interactions

## Question

What should the concrete console experience look and feel like for global search, filters, tables, detail panels, dashboard drill-downs, responsive layouts, and loading/empty/error states?

## Done when

A low-cost prototype or interaction outline is accepted as the reference for the implementation-ready specification.

## Answer

Global search in v1 covers Users, Organizations, Services, Service providers, and nested Offerings. Client and Appointment-history search are excluded; Appointments are reached through authorized dashboard drill-downs. Free-text search requires at least two characters, is debounced at approximately 250ms, and is always server-scope-enforced. Exact ID or username lookup is supported separately.

List views use server-side cursor pagination, stable ordering with allowlisted sort fields, and a default page size of 25. Search, filters, sort, cursor, and dashboard time-window state use canonical URL parameters, preserving browser navigation and shareable drill-downs without putting sensitive payloads in URLs. Filters use explicit AND semantics and the effective policy scope remains authoritative.

Canonical detail views use full-page routes; drawers or split panels are progressive enhancements. Desktop uses persistent navigation and split list/detail where useful, tablet uses collapsible navigation and drawers, and mobile uses single-column cards/rows with filters and actions in drawers. Scope and authorization visibility remain explicit at every size.

Generic exports and bulk mutations are out of scope for v1. Future exports, if approved, must be asynchronous, field-limited, scope-checked, platform-admin-only, and fully audited.

The baseline accessibility contract requires semantic controls, keyboard-complete interaction, logical focus order, visible focus, Escape-closing overlays with focus return, and no keyboard traps. Status must not rely on color alone, and touch targets should be at least 44px where practical. Full WCAG AA contrast and comprehensive live-region announcements are deferred beyond this baseline.
