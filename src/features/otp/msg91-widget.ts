const WIDGET_SCRIPT_SRC = "https://verify.msg91.com/otp-provider.js";

export type Msg91SendOtpResult = Record<string, unknown>;

export type Msg91Window = Window & {
	initSendOTP?: (config: Record<string, unknown>) => void;
	sendOtp?: (
		identifier: string,
		success?: (data: Msg91SendOtpResult) => void,
		failure?: (error: unknown) => void,
	) => void;
	verifyOtp?: (
		otp: string | number,
		success?: (data: Msg91SendOtpResult) => void,
		failure?: (error: unknown) => void,
		reqId?: string,
	) => void;
	retryOtp?: (
		channel: string | null,
		success?: (data: Msg91SendOtpResult) => void,
		failure?: (error: unknown) => void,
		reqId?: string,
	) => void;
};

let widgetScript: Promise<Msg91Window> | null = null;

/** Loads MSG91's OTP widget script only in a browser and shares one in-flight load. */
export function loadMsg91WidgetScript(): Promise<Msg91Window> {
	if (typeof window === "undefined" || typeof document === "undefined") {
		return Promise.reject(new Error("MSG91's OTP widget is only available in a browser."));
	}

	const msg91Window = window as Msg91Window;
	if (msg91Window.initSendOTP) return Promise.resolve(msg91Window);
	if (widgetScript) return widgetScript;

	widgetScript = new Promise((resolve, reject) => {
		// Always create a fresh <script> element, never reuse an existing one:
		// a <script> tag that already fired 'load' or 'error' once will never
		// fire either event again, so re-finding a stale (especially failed)
		// tag via querySelector and attaching new listeners on retry would hang
		// forever - the browser doesn't re-fetch/re-fire for a settled tag.
		const existing = document.querySelector<HTMLScriptElement>(`script[src="${WIDGET_SCRIPT_SRC}"]`);
		existing?.remove();
		const script = document.createElement("script");
		const onLoad = () => {
			if (msg91Window.initSendOTP) resolve(msg91Window);
			else reject(new Error("MSG91's OTP widget loaded without its browser API."));
		};
		const onError = () => reject(new Error("Unable to load MSG91's OTP widget."));
		script.addEventListener("load", onLoad, { once: true });
		script.addEventListener("error", onError, { once: true });
		script.src = WIDGET_SCRIPT_SRC;
		script.async = true;
		document.head.appendChild(script);
	});

	return widgetScript.catch((error: unknown) => {
		widgetScript = null;
		throw error;
	});
}

let widgetInit: Promise<Msg91Window> | null = null;

// Bounded by human interaction (solving a captcha challenge if one renders),
// not network latency - 15s was too aggressive and killed a still-in-progress
// init while a person was looking at/solving the captcha, forcing a retry.
const WIDGET_INIT_TIMEOUT_MS = 120_000;

/**
 * Loads the script (if needed) and calls `initSendOTP` exactly once per page,
 * with `exposeMethods: true` so no verification popup ever appears - callers
 * drive `sendOtp`/`verifyOtp`/`retryOtp` on the resolved window directly.
 *
 * `captchaContainerId` must already exist in the DOM (rendered by the caller,
 * inline in its own form) before this is called - MSG91's own docs example
 * pairs `exposeMethods: true` with a `captchaRenderId` (the element a captcha
 * challenge mounts into) but never document what happens if it's omitted;
 * omitting it caused init to hang forever, confirmed against a live widget.
 *
 * NOTE, confirmed against a live widget: MSG91 runs hCaptcha in *invisible*
 * mode here (no checkbox). When hCaptcha's risk engine decides a challenge is
 * needed, that challenge popup always renders as hCaptcha's own separately-
 * positioned overlay - by hCaptcha's own architecture, `container`/
 * `captchaRenderId` only ever places an inline *checkbox*, which doesn't exist
 * in invisible mode. This is not fixable from our side; most real users likely
 * never see a challenge at all (it only surfaces for traffic hCaptcha flags as
 * suspicious, e.g. repeated same-browser/IP testing).
 *
 * CONFIRMED (not an assumption - re-read directly from MSG91's own docs text):
 * the top-level `success`/`failure` callbacks in this config object fire on
 * OTP VERIFICATION completing, the same event `verifyOtp`'s own callback
 * receives - MSG91's docs say listening to both "you will receive duplicate
 * events." They do NOT signal "widget finished initializing," and never fire
 * from `initSendOTP` alone. An earlier version of this function waited on them
 * to resolve/reject init, which never happened - init would hang until the
 * timeout on every single load, unconditionally. Fixed by polling for
 * `window.sendOtp` to actually become a function instead, which is the real
 * thing every other call in this module depends on existing. The top-level
 * success/failure are still passed as required config fields but are no-ops
 * here - `sendOtp`/`verifyOtp`/`retryOtp` each get their own callbacks per call.
 *
 * Bounded by WIDGET_INIT_TIMEOUT_MS instead of polling forever - every caller
 * (sendOtp/verifyOtp/retryOtp on all three OTP surfaces) awaits this promise
 * first, so an unbounded hang here would hang all of them. The timeout is long
 * (2 minutes) because it's bounded by a human solving a captcha challenge if
 * one appears, not by network latency.
 *
 * IMPORTANT: `sendOtp`/`verifyOtp`/`retryOtp` are attached to `window`, not
 * scoped per call - there is fundamentally one MSG91 widget instance per page.
 * This is a deliberate "init once per page, reuse forever" singleton,
 * regardless of `captchaContainerId` - confirmed against a live widget that
 * hCaptcha only supports being rendered once per page load ("hCaptcha was
 * already rendered. You may want to call 'reset()' first."), with no reset
 * path exposed through MSG91's API. An earlier attempt keyed this cache by
 * `captchaContainerId` (to rebind when navigating between OTP surfaces in
 * this client-side-routed SPA without a full reload) made this *worse*: any
 * remount - including a normal dev hot-reload - generates a new container id
 * via `useId()`, triggering a second `initSendOTP` call that hCaptcha's
 * already-rendered guard silently never completes, hanging forever. Accepted
 * tradeoff: navigating between OTP surfaces without a full page reload may
 * reuse a widget still bound to an earlier, now-unmounted container - narrower
 * and less damaging than the alternative.
 */
export function initializeMsg91Widget(config: { widgetId: string; tokenAuth: string; captchaContainerId: string }): Promise<Msg91Window> {
	if (widgetInit) return widgetInit;

	widgetInit = loadMsg91WidgetScript().then((msg91Window) => {
		if (msg91Window.sendOtp) return msg91Window;

		msg91Window.initSendOTP?.({
			widgetId: config.widgetId,
			tokenAuth: config.tokenAuth,
			exposeMethods: true,
			captchaRenderId: config.captchaContainerId,
			// No-ops: these fire on OTP verification completing, not on init - see
			// the doc comment above. verifyOtp's own per-call callback is what
			// actually matters, passed separately when we call window.verifyOtp.
			success: () => {},
			failure: () => {},
		});

		return new Promise<Msg91Window>((resolve, reject) => {
			const deadline = Date.now() + WIDGET_INIT_TIMEOUT_MS;
			const poll = () => {
				if (msg91Window.sendOtp) {
					resolve(msg91Window);
					return;
				}
				if (Date.now() >= deadline) {
					reject(new Error("MSG91's OTP widget did not finish initializing in time. Please try again."));
					return;
				}
				setTimeout(poll, 150);
			};
			poll();
		});
	});

	return widgetInit.catch((error: unknown) => {
		widgetInit = null;
		throw error;
	});
}
