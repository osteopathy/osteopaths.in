---
type: task
blocked_by: []
claimed_by:
---
# Run Takeout on your own machine and a phone simulator

## Question

Reading about native is not the same as feeling it. This is hands-on work for the user's machine because it needs macOS, Xcode and optionally the Android SDK.

Checklist:
1. Install Bun 1.4.2 or newer and Node 24.16 or newer.
2. `git clone https://github.com/tamagui/takeout2` then `bun install --frozen-lockfile` then `bun dev`.
3. Open http://localhost:4200, choose the app entry, and use **Login as Demo User**. Scroll the feed, post, comment, change settings.
4. On the iOS simulator: `bunx one prebuild --platform ios` then `bunx one run:ios`.
5. If the Android SDK is installed: the same two commands for `android`.
6. Note how long each step took, anything that failed, how scrolling and navigation feel compared with the current provider app, and whether it runs on a real phone.

## Done when

The answer records what worked and what did not, the versions used, the time taken, and your honest impression of speed and feel, with screenshots if useful.

## Preparation notes (2026-10-27, from the user's machine)

Checked, not run. The dependency install was blocked by the auto-mode classifier, so the hands-on steps are still the user's.

- Bun is 1.3.14; the checklist asks for 1.4.2 or newer. Takeout's `dev` script runs through Bun (`bun env.ts -- one dev`), so upgrade first (`bun upgrade`).
- Node is v24.21.0, which meets the template's `engines` requirement (>=24.16.0).
- Xcode 27.0 is installed, and iOS 26.5 and 27.0 simulators exist (for example iPhone 17 and iPhone 18 Pro).
- No Android SDK in `~/Library/Android/sdk`, but command-line tools, emulator, platforms and NDK sit in `/opt/homebrew/share/android-commandlinetools`; `ANDROID_HOME` may need to point there.
- A shallow clone of takeout2 (commit 094595f) is in the job's temp folder; use a fresh clone in a folder of your choice instead.
