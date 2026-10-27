---
type: research
blocked_by: []
claimed_by:
---
# What a native provider app needs that the web app never did

## Question

For each capability a native provider app needs, find the realistic options, a recommendation and the effort. Check the vendors' own current documentation.

1. **Payments**: Razorpay on native (their SDK or a web view), and what Razorpay Route requires, since payments are in test mode today.
2. **Phone OTP sign-in**: our MSG91 widget is a web widget. What MSG91 offers for native, SMS autofill, and alternatives.
3. **Push notifications** (Apple and Google) alongside the planned WhatsApp and email messages, which stay server side.
4. **Uploads**: camera and gallery photos, documents and video, against R2 uploads and UploadThing.
5. **Rich text**: Tiptap is web only. What article writing looks like on native.
6. **Sharing and links**: share a provider link to WhatsApp, deep links into the app, opening maps.
7. **Secure storage and sign-in on device**, including biometric unlock.
8. **Store rules**: Apple App Review and Google Play policy for apps that handle health-related information in India, data safety forms, account deletion requirements, any medical claims review, developer account costs and typical review times.

## Done when

A findings file in `assets/` with, for each of the eight, the options, a recommendation, the effort in rough days, and how confident you are, plus a store submission checklist.

## Answer

Findings, options, effort and a store checklist: [assets/03-native-gaps-and-store-rules.md](../assets/03-native-gaps-and-store-rules.md). Read 2026-10-27.

- One ships its own native modules (push, pickers, camera, secure store, biometrics, share, links, browser, updates), so most gaps are small. Push uses raw APNs and FCM tokens, not Expo.
- **Riskiest gap: Razorpay.** Its React Native SDK is a native-module wrapper and nothing seen says it builds on React Native 0.88 / One. Spike first (1 to 2 days); fall back to hosted checkout in the in-app browser. Route needs INR 40 lakh turnover (or a self-declaration) and a written use case: ask Razorpay.
- OTP: use MSG91's server API with our own native screen (3 to 4 days); autofill support in MSG91 templates not confirmed.
- Uploads: One pickers plus R2 presigned PUT; drop UploadThing (it targets Expo). No background upload in One.
- Rich text: write articles on web for the first release; TenTap (Tiptap in a web view) later (4 to 6 days).
- Cheapest wins: share sheet and `wa.me` link, maps via openURL, push via `takeout-notifications`, secure token storage with optional Face ID lock.
- **Store rules that could block us:** Apple 5.1.1(ix) wants healthcare apps submitted by a legal entity; Google requires an organization account for health apps (verification time unknown, start early). Account deletion in the app plus a web deletion page. Reviewers cannot receive Indian SMS, so supply a demo login. Group events or provider subscriptions sold in the app may need Apple IAP or Play Billing.
- Costs: Apple USD 99 a year, Google USD 25 once. Apple reviews 50% in 24h, 90% in 48h; Google up to 7 days for some accounts.
- Total for items 1 to 7: about 19 to 28 developer days (my estimate), plus 6 to 10 for store work.
