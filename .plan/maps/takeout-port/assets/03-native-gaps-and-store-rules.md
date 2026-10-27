# Native gaps and store rules (ticket 03)

Read on 2026-10-27 from vendor documentation. Effort figures are my own estimates for one developer who already knows React, not vendor numbers. "Confidence" is about the facts and the recommendation together. Anything marked "not seen" was not in a source I read; do not treat it as true.

Two big points before the details:

1. **One ships its own native module catalogue** (about 95 pages under `apps/onestack.dev/data/native/` in the One repo), covering notifications, image picker, camera, document picker, secure store, protected store, local authentication, share, open-url, browser, file system, updates, purchases and more. It is not Expo: its docs say push uses APNs and FCM directly, and the Takeout package list contains `@better-auth/expo` but the notification package is built on `One.Notifications`. So most "native gap" items are already covered by One, which cuts the work. Source: [One native index](https://api.github.com/repos/onejs/one/contents/apps/onestack.dev/data/native) and the pages cited below. Confidence high that the modules exist; medium on how robust they are (I read docs, not code, and One 2 is young).
2. **Third-party React Native libraries** (Razorpay, MSG91, TenTap) are native-module wrappers. One's docs say it includes a podspec and Gradle module so React Native autolinking works; the docs do not say anything about third-party libraries or Expo-module compatibility ([overview](https://raw.githubusercontent.com/onejs/one/main/apps/onestack.dev/data/native/overview.mdx), read 2026-10-27). Whether Razorpay's SDK builds cleanly on React Native 0.88 (Takeout's version) is **unproven** and is the single biggest technical risk. Run a spike before committing.

Takeout facts used: React Native 0.88.0, One 2.11.4, `react-native-mmkv`, `@better-auth/expo`, `takeout-notifications` package ([package.json](https://raw.githubusercontent.com/tamagui/takeout2/main/package.json), read 2026-10-27). Takeout README: native builds are "manual and out of scope for the web cutover" ([README](https://raw.githubusercontent.com/tamagui/takeout2/main/README.md)), so expect to own the native build and signing setup yourself.

---

## 1. Payments: Razorpay on native, and Razorpay Route

**Options**
- A. **Razorpay React Native SDK** (`react-native-razorpay`, a wrapper over their native Android and iOS SDKs). Flow: create an order on the server, call `RazorpayCheckout.open(options)` with `order_id`, get a promise result, then verify the signature on the server (HMAC SHA256 of order_id and payment_id with the key secret). Docs say it supports React Native 0.60+ and is available in India, Malaysia and Singapore ([prereqs](https://razorpay.com/docs/payments/payment-gateway/react-native-integration/standard/), [integration](https://razorpay.com/docs/payments/payment-gateway/react-native-integration/standard/integration-steps-android/?preferred-country=IN); read 2026-10-27). The package repo lists version 2.1.35 and 62 open issues; it says it "doesn't work with tools like expo which doesn't support native modules" and recommends prebuild ([repo](https://github.com/razorpay/react-native-razorpay)). The troubleshooting page lists iOS framework-linking errors, Apple Silicon release-build failures and ProGuard rules ([troubleshooting](https://razorpay.com/docs/payments/payment-gateway/react-native-integration/standard/troubleshooting-faqs/?preferred-country=IN)). **Not seen:** any statement on React Native New Architecture support or on RN 0.88.
- B. **In-app browser to a hosted checkout page** (One.Browser: `SFSafariViewController` on iOS, Custom Tabs on Android). One's docs warn Android never reports when the tab closes, so you must confirm payment by server push or polling ([browser](https://raw.githubusercontent.com/onejs/one/main/apps/onestack.dev/data/native/browser.mdx)). Razorpay's own Expo workaround is a web view with callback URLs (troubleshooting page above).
- C. One.Purchases (StoreKit 2) is iOS only, with no Android store yet ([purchases](https://raw.githubusercontent.com/onejs/one/main/apps/onestack.dev/data/native/purchases.mdx)). Not relevant unless we charge providers a subscription inside the app; see store rules.

**Razorpay Route** (splitting patient payments to providers)
- Seen: Route is for one-to-many disbursement; you create a linked account, stakeholder, product configuration, then transfer by order, payment or direct transfer; linked-account APIs can be tried with test keys; test-mode linked accounts can receive live transfers after you switch keys ([integration guide](https://razorpay.com/docs/payments/route/integration-guide/?preferred-country=IN), [overview](https://razorpay.com/docs/route/)).
- Seen: **eligibility needs domestic turnover over INR 40 lakh (or export over INR 5 lakh), with a written use-case confirmation; businesses without GST can self-declare turnover.** The page says access was disabled after 31 Dec 2025 for users who had not submitted documents. The linked account must serve your customers directly. Natural persons and sole proprietors can be linked accounts. Route supports INR only. Fees: a gateway fee on the full amount plus a transfer fee per transfer, plus GST; the percentages were **not seen** ([FAQ](https://razorpay.com/docs/payments/route/faqs/?preferred-country=IN)).
- This is a business and compliance question, not a native question: Route works the same for web and native because transfers are server side. Whether a pre-revenue marketplace qualifies is **unknown**; ask Razorpay support.

**Recommendation:** Start with A (native SDK) behind a spike; keep B as the fallback because it has no native-module risk and uses the same server order and webhook code. Whichever is chosen, trust the server webhook, not the client result. Route is independent of the port; settle eligibility with Razorpay before building split payouts.

**Effort:** spike on RN 0.88 builds both platforms: 1 to 2 days. Order, verify and webhook plumbing reuses the current server logic. SDK integration: 2 to 3 days. Fallback B: 1 day. Route linked-account onboarding for providers: 4 to 6 days (server side, mostly independent of the port).
**Confidence:** medium (SDK flow high; New Architecture and RN 0.88 compatibility unknown; Route eligibility for us unknown).

## 2. Phone OTP sign-in

**Options**
- A. **MSG91 mobile SDKs.** The mobile integration page lists React Native, Flutter and Kotlin SDKs; the React Native package is `@msg91comm/sendotp-react-native`. The Kotlin SDK offers sendOTP, retryOTP and verifyOTP and a "get widgetId and authToken from the dashboard" setup ([mobile page](https://msg91.com/help/sendotp/integrate-otp-widget-into-mobile-application), [Kotlin SDK](https://github.com/Walkover-Web-Solution/sendotp-kotlin-sdk); read 2026-10-27). The npm page returned 403, so I did not see its API, version or date.
- B. **MSG91 server API driven by our own UI.** The widget docs describe a flow of send OTP (get reqId), optional retry, verify (get a JWT access token), then verify the access token server side. They state captcha validation and invisible OTP are not supported in that flow ([OTP widget docs](https://docs.msg91.com/otp-widget)). This is the same call sequence on web and native, so one implementation, and Better Auth's phone plugin can keep verifying on the server.
- C. **SMS autofill.** Android: the Google SMS Retriever API reads the code without an SMS permission (search results named `react-native-sms-retriever` and `react-native-otp-verify`; I did not fetch Google's page). iOS: the system suggests the code from a one-time-code text input; this is a platform feature that I did **not verify** in a source this session. Whether the MSG91 SMS template includes the Android app hash is **not seen** in MSG91 docs.
- D. Alternatives: Firebase phone auth, or email/password only (Takeout's default). Neither was researched; not recommended because the product relies on MSG91 and Indian DLT-registered SMS already.

**Recommendation:** B, keeping OTP server side and building a native input screen. Add SMS autofill with the platform features once the basic flow works. Avoid the React Native SDK unless the spike shows it adds something B lacks (it adds a native module on an uncertain build).
**Effort:** 3 to 4 days (native OTP screens, token handoff to Better Auth via `@better-auth/expo` or the plugin, retry timers, autofill on Android and iOS).
**Confidence:** medium. MSG91 flow seen; SDK internals and autofill-hash support not seen.

## 3. Push notifications

**What One provides:** `One.Notifications` covers scheduling, permissions, handlers, Android channels, and push tokens. Push tokens are raw **APNs (hex) and FCM** tokens, not Expo tokens. Config needs `notifications: { push: true }` in the One Vite config, then prebuild; Android also needs `android.googleServicesFile` (a Firebase project). Limits: Android scheduled alarms are inexact and can be delayed by minutes in doze; iOS repeating schedules need at least 60 seconds ([notifications](https://raw.githubusercontent.com/onejs/one/main/apps/onestack.dev/data/native/notifications.mdx)). Takeout's `takeout-notifications` wraps it: register-from-a-button, a foreground policy (`system`, `inApp`, `none`), and the app supplies the `register(token, meta)` function that stores the token on our server; it states the app must persist inbox events independently of notifications ([README](https://raw.githubusercontent.com/tamagui/takeout2/main/packages/takeout-notifications/README.md)).

**Options**
- A. Use `takeout-notifications` plus our own server sender calling **FCM HTTP v1 for Android and APNs (directly or via FCM)** for iOS. FCM can deliver to iOS if you upload an APNs key to Firebase; I did not fetch Google's page for that this session.
- B. A push vendor (OneSignal and similar). Not researched; adds a vendor, and tokens are standard APNs/FCM so we can switch later.

**Recommendation:** A. Pushes carry only a short reference ("You have a new booking") and open the in-app item, with no health details in the payload, because the payload passes through Apple and Google. WhatsApp and email stay server side as planned; push becomes one more channel in the notifications plan, keyed by a `device` table (token, platform, person). Need: Apple Developer account with push key, a Firebase project, and a sender job.
**Effort:** 4 to 6 days (token table and endpoints, sender with retries and invalid-token cleanup, permission prompt UX, tap routing to the right screen, Android channels, test on real devices; iOS push does not work in the simulator for real tokens in many setups, which I did not verify).
**Confidence:** high on what One exposes; medium on effort.

## 4. Uploads: camera, gallery, documents, video

**What One provides:** `One.ImagePicker` (`launchLibrary`, `launchCamera`, permissions; returns `uri`, size, mime type, duration; copies live in cache and can be removed by the system) ([image-picker](https://raw.githubusercontent.com/onejs/one/main/apps/onestack.dev/data/native/image-picker.mdx)); `One.DocumentPicker.getDocument` (returns cache copies, no permissions needed) ([document-picker](https://raw.githubusercontent.com/onejs/one/main/apps/onestack.dev/data/native/document-picker.mdx)); `CameraView` and a document camera (the platform page says the document camera is not supported on Android) ([platform-support](https://raw.githubusercontent.com/onejs/one/main/apps/onestack.dev/data/native/platform-support.mdx)); an image manipulator exists (page title only, contents not read). **One.FileSystem has no upload or download tasks and no background upload** ([file-system](https://raw.githubusercontent.com/onejs/one/main/apps/onestack.dev/data/native/file-system.mdx)), so the upload itself is plain `fetch` from JS.

**Options**
- A. **R2 presigned PUT**: our server signs a short-lived URL (expiry 1 second to 7 days, content type can be locked, treat the URL as a bearer secret), the app PUTs the file bytes. Presigned URLs work only on the S3 API domain, not custom domains, and POST form uploads are not supported ([R2 docs](https://developers.cloudflare.com/r2/api/s3/presigned-urls/)). Serving files then goes through a Worker or a public bucket domain.
- B. **UploadThing**: its Expo package `@uploadthing/expo` needs `expo-image-picker` and `expo-document-picker` and has no prebuilt components; its guide assumes Expo API routes, called experimental ([UploadThing Expo](https://docs.uploadthing.com/getting-started/expo)). Using it without Expo is **not addressed** in that page. Takeout itself already deploys an R2 bucket for uploads (grounding facts).

**Recommendation:** A with the One pickers. This also removes the UploadThing dependency from the port. Keep the file-type and size checks on the server when signing, and compress images with the image manipulator before upload. Large video on flaky Indian mobile networks has no resumable or background upload in One; limit video to short clips at first or use multipart presigned uploads later.
**Effort:** 3 to 5 days (signing endpoint with ownership checks, picker and camera UX, permissions strings, progress and retry, migration of existing UploadThing file references). Video: add 2 to 3 days if needed.
**Confidence:** medium-high.

## 5. Rich text (article writing)

**Options**
- A. **TenTap** (`@10play/tentap-editor`): Tiptap and ProseMirror running inside `react-native-webview` with a React Native toolbar; supports headings, lists, links, images; MIT; README says it supports Expo prebuild, the New Architecture and React Native 0.74+ ([README](https://raw.githubusercontent.com/10play/10tap-editor/main/README.md)). It keeps Tiptap's JSON/HTML document format, so articles written on web and native stay compatible. It adds `react-native-webview` as a native dependency; untested on One.
- B. **A native rich-text component** such as Software Mansion's `react-native-enriched` (a comparison page exists at docs.swmansion.com; I did not read it, so I cannot say what it supports or its stability).
- C. **Web view of the existing web editor** or **write articles on web only** for the first native release. Cheapest, and article writing is a long-form task many providers will do on a laptop.
- D. Markdown with a plain text field and preview.

**Recommendation:** C for the first release (read articles natively, write on web), then A when native article writing is wanted; keep Tiptap JSON as the stored format so nothing is lost. Decide with ticket 06 (first release contents).
**Effort:** C: 0.5 days (link out). A: 4 to 6 days (WebView bridge, toolbar, image insertion through the upload flow, keyboard handling on both OSes). B: unknown.
**Confidence:** medium.

## 6. Sharing and links

**Share a provider link to WhatsApp**
- `One.Share.share` opens the system share sheet with text, a URL, or a file; WhatsApp appears there. On Android "completed" is only a hint, and file sharing is limited to the app cache ([share](https://raw.githubusercontent.com/onejs/one/main/apps/onestack.dev/data/native/share.mdx)). `One.openURL` opens any scheme, with graceful rejection if nothing handles it ([open-url](https://raw.githubusercontent.com/onejs/one/main/apps/onestack.dev/data/native/open-url.mdx)).
- A direct WhatsApp link with a prefilled message and no recipient is `https://wa.me/?text=<urlencoded text>`; with a recipient, `https://wa.me/<number in international format>?text=...` ([WhatsApp click to chat](https://faq.whatsapp.com/general/chats/how-to-use-click-to-chat/?lang=kk), via search result summary; I did not read the full page). The open-url page says nothing about `canOpenURL` or manifest query declarations, so checking whether WhatsApp is installed is **not covered**.
- Recommendation: use the share sheet by default (no WhatsApp-specific code, no manifest entries) with a provider link plus a short message; add an explicit "Send on WhatsApp" button using the `wa.me` link, which also opens WhatsApp Business.

**Deep links into the app**
- One supports custom scheme and universal links. `one prebuild` writes the scheme into `Info.plist` and `AndroidManifest.xml`; `router.linking.prefixes` strips URL prefixes before route matching. For universal and app links, the docs delegate to Apple and Google: iOS needs the associated-domains entitlement; for Android you add the hosts to the generated project manually ([deep linking](https://raw.githubusercontent.com/onejs/one/main/apps/onestack.dev/data/docs/guides-deep-linking.mdx)). We would also serve `apple-app-site-association` and `assetlinks.json` from the web domain (not read in a source this session; standard platform requirement).
- Takeout's README mentions a `takeout` URL scheme in native identity (README above).

**Opening maps**
- `One.openURL` with a maps URL works through the system. One also lists a `map` module (page not read) and a `location` module. Recommendation: `openURL` with a `geo:` or maps https link, with no new SDK.

**Effort:** share and WhatsApp: 1 day. Deep links including AASA, assetlinks and testing on real devices: 2 to 3 days. Maps: 0.5 day.
**Confidence:** high for share and open URL; medium for universal links (One leaves the manual steps to us).

## 7. Secure storage and sign-in on device

**What One provides**
- `One.SecureStore`: iOS Keychain; Android AES-256-GCM under an Android Keystore key; async and sync methods; small string values only; optional `requireAuthentication` biometric binding; **iOS Keychain items survive app uninstall**, and on Android encrypted prefs restored from backup can lose their key ([secure-store](https://raw.githubusercontent.com/onejs/one/main/apps/onestack.dev/data/native/secure-store.mdx)).
- `One.ProtectedStore`: every access requires biometric or passcode, fixed policy per item, invalidated when biometric enrollment changes ([protected-store](https://raw.githubusercontent.com/onejs/one/main/apps/onestack.dev/data/native/protected-store.mdx)). The two pages differ on how secure store handles auth; I read the summaries, not the code.
- `One.LocalAuthentication`: `canEvaluatePolicy`, `evaluatePolicy(reason)`; iOS needs `native.app.ios.faceIdUsageDescription`; it **hides the passcode fallback**, so we must offer our own recovery path; Android reports biometry kinds only approximately ([local-authentication](https://raw.githubusercontent.com/onejs/one/main/apps/onestack.dev/data/native/local-authentication.mdx)).
- Better Auth on native: Takeout includes `@better-auth/expo`, which presumably stores the session token on device; I did not read how or whether it uses SecureStore. Also `react-native-mmkv` is present (fast, not for secrets unless encrypted; the earlier package summary called it "secure", which I treat as not reliable).
- Sign in with Apple exists in One (iOS only) ([auth](https://raw.githubusercontent.com/onejs/one/main/apps/onestack.dev/data/native/auth.mdx)). We do not need it: Apple rule 4.8 applies only to apps that offer third-party or social login, and we use phone OTP.

**Recommendation:** Keep the session token in SecureStore. Offer an optional "unlock with Face ID / fingerprint" setting that gates re-opening the app after it has been in the background for some minutes, using LocalAuthentication, with phone OTP as the fallback. Providers see patient names and contact details, so this is a sensible default for the Clients tab. Do not store patient data on device beyond cache; when logging out, clear cache and tokens. Remember the iOS Keychain-survives-uninstall behaviour when testing sign-out and account deletion.
**Effort:** 2 to 3 days (token storage wiring, app lock setting, background timeout, fallback, logout cleanup).
**Confidence:** medium-high.

## 8. Store rules (Apple App Store and Google Play)

Read on 2026-10-27. Policies change; re-read the linked pages before submission.

**Apple** ([Review Guidelines](https://developer.apple.com/app-store/review/guidelines/))
- **5.1.1(v)** If the app supports account creation, it must offer account deletion inside the app. Apple's page notes you can keep data you are legally required to keep (health records are named as an example), and regulated industries may add confirmation steps ([search result for 5.1.1(v) page](https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion)).
- **5.1.1(ix)** Apps in highly regulated fields, healthcare included, "should be submitted by a legal entity that provides the services, and not by an individual developer." **This can block submission under a personal account.** Organization enrollment needs a registered legal entity (no DBAs), a D-U-N-S number, a work email on the organization's domain, a working website, and a person with legal binding authority ([enroll](https://developer.apple.com/programs/enroll/)). How long a D-U-N-S number takes in India was **not seen**.
- **1.4.1** Medical apps that could give inaccurate data or be used for diagnosing or treating "may be reviewed with greater scrutiny"; apps should remind users to check with a doctor; apps that claim measurements using only device sensors are not allowed. We schedule appointments and do not diagnose, but wording on profiles and in the store listing must avoid cure and diagnosis claims.
- **5.1.3** Health data may not be used for advertising, marketing or data mining outside health management. **5.1.2** Disclose third-party sharing, including AI, and get permission.
- **3.1.3(e)** Physical services consumed outside the app (an in-person appointment) must use non-IAP payments (card, Apple Pay); **3.1.3(d)** one-to-one real-time person-to-person services (such as medical consultations) may use other payment methods, while one-to-few and one-to-many must use IAP. So Razorpay for appointment payments is allowed for in-person and one-to-one sessions. **Group classes and events sold in-app (one-to-many) may need IAP**: check the Events feature. **Charging providers a subscription or sponsor fee inside the app would need IAP**; keep that on the web, or confirm the rules (reader and external-purchase rules were not researched).
- **2.1(a)** Provide a working demo account (login by phone OTP is a problem: supply a demo number with a fixed OTP, or a review bypass). **Review mistake risk:** reviewers cannot receive Indian SMS.
- **Privacy:** privacy policy URL mandatory; App Privacy labels must declare health data, phone number and user ID, and data collected by SDKs ([App Privacy Details](https://developer.apple.com/app-store/app-privacy-details/)). Info.plist purpose strings must be clear (camera, photos, Face ID, notifications).
- **Cost:** USD 99 per year, prices vary by region (confirm the INR price at enrollment); fee waivers for nonprofits and similar ([enroll](https://developer.apple.com/programs/enroll/)).
- **Review time:** Apple says it typically reviews at least 50% of submissions in under 24 hours and 90% in under 48 hours ([App Review](https://developer.apple.com/distribute/app-review/)). First submissions and medical apps often take longer; I have no source for that, treat it as my caution.
- Top rejection reasons Apple lists: crashes, placeholder content, broken links, incomplete review info (demo account), privacy policy problems, unclear purpose strings.

**Google Play**
- **Developer account:** one-time USD 25 fee; personal or organization account; government ID and a card in your legal name; age 18+ ([Play Console registration](https://support.google.com/googleplay/android-developer/answer/6112435)).
- **Health apps must be organization accounts.** The Play Console Requirements page I fetched says health apps, "including medical applications and human subjects research apps," must register as an Organization account ([requirements](https://support.google.com/googleplay/android-developer/answer/10788890)); I did not see which exact definition of "medical application" applies to an appointment-booking tool, so confirm. D-U-N-S details for organization accounts were not on the page I read.
- **Personal accounts created after 13 Nov 2023** need at least 12 testers opted in to a closed test, continuously for 14 days, before production access ([testing requirement](https://support.google.com/googleplay/android-developer/answer/14151465)). It applies to personal accounts; I did not see an explicit statement about organization accounts, so budget two weeks as a precaution if unsure.
- **Health apps declaration** on the App content page; apps that make health or medical claims must clearly disclose purpose, claimed benefits, basis, intended users, risks and disclaimers ([health apps](https://support.google.com/googleplay/android-developer/answer/13996367)).
- **Data safety form** and a privacy policy are required before review ([requirements page](https://support.google.com/googleplay/android-developer/answer/10788890)); declare health info, phone number, photos, and SDK collection.
- **Account deletion:** must provide an in-app path **and a web link** where users can request account and data deletion, including after uninstalling; deletion scope names health data; legitimate retention must be disclosed ([account deletion](https://support.google.com/googleplay/android-developer/answer/13327111)). We need a public deletion request page on the web.
- **Payments:** Play Billing is not required for physical goods or services (examples given: transport, cleaning, gym memberships, tickets); the page does not address health services explicitly ([payments policy](https://support.google.com/googleplay/android-developer/answer/9858738)). In-app digital features sold to providers (subscriptions) would need Play Billing.
- **Review time:** Google says some accounts get extended review "up to seven days or longer in exceptional cases" ([publishing overview](https://support.google.com/googleplay/android-developer/answer/9859751)); typical times not stated on that page.

**Not researched** (flag for ticket on testing and builds): Apple privacy manifests and required-reason APIs, Android target API level deadline, India-specific law (the DPDP Act and telemedicine rules) for health data, Apple's App Store small-business program, advertising ID declarations, the exact Apple and Google wording on "health claims" for physiotherapy or osteopathy listings.

**Effort:** account setup and entity verification: 1 to 3 days of work but possibly 1 to 4 weeks elapsed (unknown; start early). Account deletion in app and on web: 2 to 3 days (needs a data-retention decision on appointments and clinical notes). Store listings, privacy forms, screenshots, demo account: 3 to 4 days. Reviews: allow 1 week per store for the first submission plus rejections.
**Confidence:** high on the rules quoted; low on elapsed times for entity verification and first-review outcomes.

---

## Store submission checklist

Account and legal
- [ ] Decide the legal entity that publishes the app (Apple 5.1.1(ix) wants a legal entity for healthcare; Google wants an organization account for health apps). Confirm D-U-N-S availability and timing for that entity; start now, it is the longest unknown.
- [ ] Apple Developer Program as an organization (USD 99 a year; check INR price). Google Play Console as an organization (USD 25 once).
- [ ] Public website with a contact address on the organization's domain (Apple enrollment asks for one).
- [ ] Privacy policy and terms at stable public URLs, covering health data, phone number, photos, SDKs, retention and deletion.

Product requirements
- [ ] Account deletion inside the app, plus a public web page for deletion requests (Google). Decide what is kept (appointment records, notes) and say so.
- [ ] Wording review: no diagnosis, cure or treatment claims; add "consult a doctor" style notes where needed (Apple 1.4.1, Google health claims).
- [ ] Payments: appointment payments through Razorpay only for in-person or one-to-one services; check Events and any group sessions (Apple 3.1.3(d)); no in-app sale of provider subscriptions without IAP or Play Billing.
- [ ] Review access: a demo provider account that signs in without receiving an Indian SMS (fixed-OTP test number or review bypass), with sample data; write review notes.
- [ ] Permission purpose strings: camera, photos, Face ID, notifications, location if used.
- [ ] Push payloads contain no health details.

Forms
- [ ] Apple App Privacy labels (health and fitness, phone number, user ID, SDK data).
- [ ] Google Data safety form and Health apps declaration; content rating; target audience.
- [ ] List every third-party SDK (Razorpay, MSG91, crash reporting, analytics) and what each collects.

Build and release
- [ ] Release builds on real devices, both OSes: payments, OTP and autofill, push, camera and upload, deep links, app lock.
- [ ] Signing: Apple certificates and push key, Android upload key and Play App Signing, Firebase `google-services.json`; Takeout leaves native builds manual.
- [ ] Store listing: name, description, screenshots, icon, support URL, category.
- [ ] Android: if the account is personal, run the closed test (12 testers, 14 days) first.
- [ ] TestFlight and a Play closed or internal test track before the first production submission.
- [ ] Plan for review time: Apple usually 1 to 2 days, Google up to 7 days or more for new accounts; leave a week of slack per store.
- [ ] Decide how fixes ship between releases: One.Updates can ship JavaScript and assets only, never native changes, with its own rollback limits ([updates](https://raw.githubusercontent.com/onejs/one/main/apps/onestack.dev/data/native/updates.mdx)). Check the store rules on code-update delivery before relying on it (not researched).

---

## Summary table

| # | Gap | Recommendation | Effort (days) | Confidence |
|---|-----|----------------|---------------|------------|
| 1 | Payments | Razorpay native SDK after a build spike; hosted checkout in One.Browser as fallback; settle Route eligibility with Razorpay | 3 to 5, Route 4 to 6 | medium |
| 2 | Phone OTP | MSG91 server API with our own native OTP screen; add autofill | 3 to 4 | medium |
| 3 | Push | `takeout-notifications` + FCM and APNs sender; no health details in payloads | 4 to 6 | high / medium |
| 4 | Uploads | One pickers + R2 presigned PUT; drop UploadThing | 3 to 5 | medium-high |
| 5 | Rich text | Web-only writing first; TenTap later | 0.5 or 4 to 6 | medium |
| 6 | Share and links | System share sheet, wa.me link, deep links, maps via openURL | 3.5 to 4.5 | high / medium |
| 7 | Secure storage | SecureStore token + optional biometric app lock | 2 to 3 | medium-high |
| 8 | Store rules | Organization accounts, deletion flow, demo account, forms | 6 to 10 plus elapsed wait | high rules / low timing |

Total for items 1 to 7 is roughly 19 to 28 days of one developer, on top of the screens themselves. These are my estimates, not source figures.
