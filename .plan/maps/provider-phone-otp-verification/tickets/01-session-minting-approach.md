---
type: research
blocked_by: []
undermined_by: []
assets: []
---

# Session-minting approach for phone-verified sign-in

## Question

better-auth v1.6.23 ships a bundled `phoneNumber` plugin, but it assumes better-auth itself originates and verifies the OTP (`sendOTP`/`verifyOTP` hooks). In this design, MSG91's widget originates and verifies the OTP entirely client-side; our backend only round-trips the widget's access-token through MSG91's `verifyAccessToken` API to confirm it. Given that, what's the correct, supported way to mint a real better-auth session for the resolved user once our server has independently confirmed the phone is verified?

Investigate better-auth's public/internal APIs (`auth.api.*`, `internalAdapter`, or any documented "credential-less sign-in" / custom session-creation path) for v1.6.23 specifically, and determine:
- Can this be done through `auth.api` public surface, or does it require reaching into `internalAdapter`/lower-level APIs?
- Is there a supported pattern for "I've verified this out-of-band, mint a session" that doesn't require pretending to be the `phoneNumber` plugin's own OTP flow?
- Whether adopting the bundled `phoneNumber` plugin anyway (configuring its `sendOTP` to no-op since MSG91 already sent it, and `verifyOTP` to call MSG91's `verifyAccessToken` instead of checking a stored code) is viable and simpler than hand-rolling, or whether that fights the plugin's assumptions in a way that's worse than a custom approach.
- Whatever `tanstackStartCookies` (the last plugin in `src/lib/auth.ts`) requires to correctly finalize a session created this way.

## Done when

A concrete, named API call sequence (or plugin configuration) is settled — specific enough that ticket 06 (sign-in phone+OTP flow) can implement it without further investigation, and it's confirmed to work with this repo's exact better-auth version and existing plugin stack (`organization`, `tanstackStartCookies`).

## Answer

**Adopt the bundled `phoneNumber` plugin, with `verifyOTP` delegating to MSG91's `verifyAccessToken`. Don't hand-roll a custom session-minting path.** This is a supported use of the plugin's own public surface, not a workaround — it's exactly the extension point the plugin ships for "an external provider owns OTP delivery/verification." Confirmed by reading `node_modules/better-auth@1.6.23`'s source directly (not docs), specifically `dist/plugins/phone-number/{index,routes,types}.mjs`.

**Concrete API call sequence for the sign-in flow (ticket 06 can implement directly):**

1. Client obtains a verified MSG91 access-token via the widget (out of scope for this ticket).
2. Server calls `auth.api.verifyPhoneNumber({ body: { phoneNumber, code: msg91AccessToken, disableSession: false }, headers })` from inside a TanStack Start `createServerFn` handler (request context must be live — see cookie note below). `code` is just the opaque string the plugin passes through to `verifyOTP`; MSG91's access-token is used as that string, not a numeric OTP.
3. Configure the plugin in `src/lib/auth.ts` as:
   ```ts
   phoneNumber({
     sendOTP: async () => { /* no-op: MSG91's widget sends the OTP, better-auth never does */ },
     verifyOTP: async ({ phoneNumber, code }) => {
       // call MSG91 verifyAccessToken with code (the widget's access-token) and confirm it
       // resolves to this phoneNumber; return true/false — throw nothing, this is a predicate.
       return await verifyMsg91AccessToken({ phoneNumber, accessToken: code });
     },
     // signUpOnVerification intentionally omitted — phone sign-in must not create accounts.
   })
   ```
4. Effect of `auth.api.verifyPhoneNumber` when `opts.verifyOTP` is set (`dist/plugins/phone-number/routes.mjs`, `verifyPhoneNumber` handler, ~line 276 onward):
   - Calls `opts.verifyOTP({phoneNumber, code}, ctx)` instead of checking a stored verification-table row at all — MSG91 is the source of truth, no stored-OTP bookkeeping needed.
   - Looks the user up by `phoneNumber` via `ctx.context.adapter.findOne`. If not found, and `signUpOnVerification` is **not** configured, the handler falls through to `if (!user) throw APIError(...FAILED_TO_UPDATE_USER)` — i.e. unknown phone numbers are naturally rejected without extra guard code, which matches this effort's "sign-in only, never sign-up" requirement for free.
   - If found, calls `ctx.context.internalAdapter.updateUser(user.id, { phoneNumberVerified: true })`.
   - Unless `disableSession: true`, calls `ctx.context.internalAdapter.createSession(user.id)` (internal-only API, confirmed at `dist/db/internal-adapter.mjs:162`, signature `createSession(userId, dontRememberMe?, override?, overrideAll?)`) and `setSessionCookie(ctx, {session, user})` — then returns `{status: true, token, user}`.
   - This is the same session-creation call `signInPhoneNumber`'s own password-based flow uses (`routes.mjs:96`) — i.e. `verifyPhoneNumber` with a custom `verifyOTP` is a first-class "credential-less, I've verified this myself, mint a session" path already built into the plugin. No `internalAdapter` reach-in needed from *our* code — the plugin does that reach-in internally, and we drive it entirely through the public `auth.api.verifyPhoneNumber` surface.

**Why not hand-roll instead:** a fully custom endpoint would have to reimplement exactly this lookup/verify/createSession/setSessionCookie sequence by calling `ctx.context.internalAdapter.createSession` and `setSessionCookie` directly from a bespoke `createAuthEndpoint`/server function — strictly more code, more surface to keep in sync with better-auth internals across upgrades, and no behavioral difference. The plugin's `verifyOTP` override is the documented seam (`types.d.mts`: "useful when using SMS providers that handle their own OTP generation and verification") for precisely this MSG91-owns-the-OTP situation — this is not fighting the plugin's assumptions, it's the intended assumption.

**`sendOTP` is mandatory at the type level** (`PhoneNumberOptions.sendOTP` is non-optional in `types.d.mts`) even though our flow never triggers it — the widget originates the OTP client-side, so we never call `/phone-number/send-otp` or use `signInPhoneNumber`'s `requireVerification` branch. A no-op async stub satisfies the type; it will simply never run in this flow.

**`tanstackStartCookies` requirement:** nothing special to configure — it's a global `after`-hook plugin (`dist/integrations/tanstack-start.mjs`) whose matcher matches every endpoint call (`matcher(ctx) { return true }`) and, if `ctx.context.responseHeaders` carries a `set-cookie` header, forwards each cookie to `@tanstack/react-start/server`'s `setCookie`. That only works if there's a *live* TanStack Start request context for `setCookie` to attach to (it uses TanStack Start's own AsyncLocalStorage-backed request context) — so the one real requirement is: **call `auth.api.verifyPhoneNumber` from inside a `createServerFn` handler for the actual sign-in request**, the same way this repo's existing `auth.api.getSession({ headers })` calls are made (see `src/features/*/​*.server.ts`), not from a detached background job or webhook handler with no active request. As long as that holds, session-cookie finalization is automatic — no extra `tanstackStartCookies`-specific code is needed beyond what the plugin already does internally.

**Field-mapping caveat for ticket 06/04:** the plugin defaults to a `phoneNumber` field name, but this repo's schema currently has `userTable.phone` (per `map.md`'s Notes) — the plugin's `schema` option (`schema?: InferOptionSchema<typeof schema>`) will need mapping to whatever field names ticket 04's migration lands on, same pattern already used for `session`/`account`/`organization` field/model remaps in `src/lib/auth.ts`. Not resolved here — flagged for whichever ticket wires up the plugin config for real.
