# Define the First Osteopathy Settings Contract

Type: grilling
Status: resolved
Blocked by:

## Question

What settings must be usable in the first complete journey at `/osteopathy/settings`, which settings are local versus server-persisted, and how should saved settings be reflected after sign-out and returning sign-in? Include profile photo, bottom-bar module preferences, service-specific profile data, loading/error states, and unauthenticated access behavior.

## Answer

- `/osteopathy/settings` has a focused profile panel containing display name, profile photo, short bio, contact details, clinic location, and social links.
- App-level preferences, including bottom-bar module selection, live in a separate settings panel and are device-local for the current browser/device.
- Profile data and profile photo are server-persisted and must survive sign-out and returning sign-in on another device.
- Clients, offerings, and availability are separate tab panels with their own server-backed workflows; they are not folded into the main profile form.
- Credentials and testimonials remain in their dedicated workflows or later scope rather than being duplicated in the profile panel.
- Each panel saves independently and owns its own validation, loading, success, and error states.
- Signed-out access to settings follows the journey decision and navigates to the public homepage `/`.
