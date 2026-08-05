---
type: grilling
blocked_by: [01, 02]
claimed_by: copilot-cli
---
# Shared edit overlay and refresh contract
## Question

How should the Client profile and Clients list reuse the existing ResponsiveFormOverlay and ClientEditor for editing, including controlled open/close state, form remounting, save/cancel behavior, status actions, and invalidation of Client and appointment data?

## Done when

The edit workflow is consistent from both surfaces, saves in place on the profile, preserves cancellation behavior, and specifies every affected query refresh.

## Answer

- **One editor, two callers:** The Clients list and `/osteopathy/clients/$clientId` profile both render the existing `ResponsiveFormOverlay` and `ClientEditor`. The editor is `mode="edit"` with the selected provider-owned `ClientRecord` as `initialValues`; profile editing is an overlay action, not a second full-page form. The profile route stays mounted and does not navigate to the Clients list after save.
- **Controlled state:** Each caller owns `editorOpen` and `editingClient`. `startEdit(client)` selects the record and opens the overlay. `onOpenChange(false)`, the close button, Escape, and an explicit cancel/close action all call one `closeEditor()` that sets `editorOpen` to `false` and clears `editingClient`. There is no internal trigger or uncontrolled overlay state. The profile's save callback closes the overlay in place; it must not call `navigate`.
- **Remount and draft isolation:** Key only the `ClientEditor`, not the overlay, with the selected record identity (`key={editingClient?.id ?? "new"}`). Clearing the selection on every close makes the key change before the same record is opened again; switching records also changes it. This remounts the Form with fresh server values and guarantees that a cancelled or failed draft cannot leak into the next edit. The overlay itself remains controlled by `open`.
- **Save contract:** `ClientEditor` submits through the standard `useFormServerMutation(updateClientFn, ...)`. On a successful update, it awaits invalidation, then calls the existing `onSaved()` callback; both callers close only from that callback. There are no optimistic profile, list, or appointment updates. The active profile therefore shows the server result after its query refetch, while the list and appointment surfaces converge through the same invalidation contract.
- **Mutation invalidation:** An update for `clientId` invalidates:
  1. `providerAppQueryKeys.client(clientId)` (the profile details);
  2. the `providerAppQueryKeys.clients` prefix (all Clients list filters and pages);
  3. the `providerAppQueryKeys.appointments` prefix (the provider's appointment list, including rows that display the Client);
  4. the client-appointment prefix for that `clientId` (every `upcoming`, `past`, `cancelled`, or `all` page and cursor from Ticket 02).

  The profile and appointment query keys stay separate. Use a stable parent key such as `["provider-app", "client-appointments", clientId]` with `{ view, limit, cursor }` below it so one invalidation refreshes every profile appointment view without conflating it with the provider-wide appointment list. Await these invalidations before `onSaved`; inactive queries are marked stale and active queries refetch.
- **Cancel, close, and errors:** Closing without a successful submit performs no mutation and no invalidation; the profile's rendered data remains unchanged. A field validation error stays in the editor and maps through `formErrors`. A server or network error stays in the open overlay as a page-level `role="alert"`; entered values remain available for correction and retry. A failed save never closes the overlay or partially updates the profile. While saving, disable submit and show `Saving...`; ignore duplicate submissions and keep the overlay open until success or failure.
- **Status and archive behavior:** The edit form's existing status field is authoritative for `active`, `archived`, and `blocked`. Saving a status change uses the same update and invalidation contract; it does not change appointment lifecycle fields. The Clients list keeps its dedicated archive confirmation and Restore action for status-only operations. Those mutations invalidate the client detail, Clients list, provider appointment, and client-appointment prefixes as applicable. The current list filter remains in force: changing an active client to archived or blocked can remove its row from the default Active list after refresh, but does not redirect the provider. Archived and blocked profiles remain addressable when owned by the provider; blocked status continues to prevent disallowed future appointment operations, while existing appointment history remains readable.
- **Loading and stale data:** Profile details and profile appointments retain Ticket 02's independent loading, background-refresh, retryable-error, and empty states. The Edit action is available only when a Client record is present; background refresh keeps the last successful values visible and announces updating status rather than replacing them with a blank form. A profile-query error does not suppress an independently loaded appointment section, and vice versa. The Clients list likewise keeps its existing initial loading and `Updating results...` states while invalidation runs.
- **Accessibility and responsive behavior:** Keep the overlay's required title and description. `ResponsiveFormOverlay` supplies Dialog/Drawer semantics, focus trapping, Escape handling, and focus restoration; the caller's controlled `onOpenChange` is the single dismissal path. Render mutation errors with `role="alert"` and saving/loading messages with an appropriate live `role="status"`/`aria-live`. Preserve labelled Form controls, keyboard-submit behavior, mobile 44px targets, scrollable Drawer content, safe-area bottom padding, and actions that remain reachable without content overlap. On successful close, focus returns to the originating Edit control; on cancel, no success announcement is emitted.
