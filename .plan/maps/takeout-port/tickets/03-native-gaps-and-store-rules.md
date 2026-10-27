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
