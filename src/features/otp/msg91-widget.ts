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

// Init is script load + initSendOTP bootstrapping window.sendOtp + the captcha
// rendering into the container. Not bounded by a human (captcha challenges are
// tied to the sendOtp/verifyOtp calls themselves, confirmed live).
const WIDGET_INIT_TIMEOUT_MS = 30_000;
// After initSendOTP, how long to wait for hCaptcha to render into the container
// before treating init as ready anyway (in case captcha is off for the account).
const CAPTCHA_RENDER_WAIT_MS = 6_000;
const POLL_MS = 100;

const CAPTCHA_CONTAINER_ID = "msg91-otp-captcha";
const CAPTCHA_PARKING_ATTR = "data-msg91-captcha-parking";

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * The ONE captcha container MSG91's widget renders its hCaptcha into. Created
 * outside React and never destroyed: it is adopted into whichever surface's
 * slot is on screen (see attachCaptchaSlot) and otherwise parked in a hidden
 * holder on <body>. Looked up by id first so a hot-reloaded module re-finds the
 * live element instead of creating a second one.
 */
function ensureCaptchaContainer(): HTMLElement {
	const existing = document.getElementById(CAPTCHA_CONTAINER_ID);
	if (existing) return existing;

	let parking = document.querySelector<HTMLElement>(`[${CAPTCHA_PARKING_ATTR}]`);
	if (!parking) {
		parking = document.createElement("div");
		parking.setAttribute(CAPTCHA_PARKING_ATTR, "");
		parking.hidden = true;
		document.body.appendChild(parking);
	}
	const container = document.createElement("div");
	container.id = CAPTCHA_CONTAINER_ID;
	parking.appendChild(container);
	return container;
}

/**
 * Adopts the persistent captcha container into `slot` (a placeholder the
 * calling surface renders wherever it wants the captcha to appear) and returns
 * a cleanup that parks it again - but only if it is still in this slot, so one
 * surface unmounting can't yank it out of another that adopted it since.
 *
 * Moving (rather than recreating) the container is deliberate. See
 * initializeMsg91Widget: the widget can only ever be initialized once, so its
 * captcha must survive every unmount of every surface.
 */
export function attachCaptchaSlot(slot: HTMLElement): () => void {
	const container = ensureCaptchaContainer();
	if (container.parentElement !== slot) slot.appendChild(container);
	return () => {
		if (container.parentElement !== slot) return;
		const parking = document.querySelector<HTMLElement>(`[${CAPTCHA_PARKING_ATTR}]`) ?? document.body;
		parking.appendChild(container);
	};
}

/**
 * Clears a used or expired human check so its checkbox shows unticked again,
 * and brings it into view. MSG91 only asks for the check when a code is sent,
 * so after the wrong-code limit the person has to tick it again before asking
 * for a new code. The check is the only hCaptcha on the page, so it needs no id.
 */
export function showCaptchaAgain() {
	if (typeof window === "undefined") return;
	try {
		(window as unknown as { hcaptcha?: { reset: () => void } }).hcaptcha?.reset();
	} catch {
		// the check is not on the page; nothing to reset
	}
	document.getElementById(CAPTCHA_CONTAINER_ID)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
}

async function waitUntilReady(msg91Window: Msg91Window, container: HTMLElement): Promise<void> {
	const started = Date.now();
	for (;;) {
		const apiReady = typeof msg91Window.sendOtp === "function";
		const captchaRendered = container.childElementCount > 0;
		if (apiReady && (captchaRendered || Date.now() - started >= CAPTCHA_RENDER_WAIT_MS)) return;
		if (Date.now() - started >= WIDGET_INIT_TIMEOUT_MS) {
			throw new Error("MSG91's OTP widget did not finish initializing in time. Please try again.");
		}
		await sleep(POLL_MS);
	}
}

/**
 * Loads MSG91's script and initializes its widget - exactly once per page -
 * with `exposeMethods: true` so no verification popup ever appears. Callers
 * drive `sendOtp`/`verifyOtp`/`retryOtp` on the resolved window directly.
 *
 * WHY ONCE, EVER (read from MSG91's own bundle, then confirmed in a browser):
 * every `initSendOTP` call REMOVES the existing <msg91-otp-provider> element
 * and creates a brand-new widget instance. But that instance's
 * `exposeMethodsToWindow()` only defines `window.sendOtp/verifyOtp/retryOtp`
 * if they don't already exist, and defines them non-writable and
 * non-configurable - so they stay bound to the FIRST instance forever. A
 * second init therefore leaves a new instance (whose captcha checkbox the user
 * actually clicks, storing the token on itself) while `window.sendOtp` keeps
 * talking to the dead first instance, which never sees a token: "captcha
 * clicked, Send OTP loads forever". Earlier attempts to re-bind per container
 * fixed how the captcha looked but caused exactly that. The only safe shape is
 * one instance whose captcha container is never destroyed - see
 * attachCaptchaSlot.
 *
 * If a previous attempt failed, a retry re-waits for readiness but only calls
 * `initSendOTP` again if the methods were never exposed at all.
 *
 * The top-level `success`/`failure` callbacks in this config fire on OTP
 * VERIFICATION completing (MSG91's docs: listening to both this and
 * `verifyOtp`'s own callback gives "duplicate events") - not on init - so they
 * are deliberate no-ops. Readiness is `window.sendOtp` being a function AND
 * the captcha having rendered into the container (capped, in case captcha is
 * disabled for the account).
 */
export function initializeMsg91Widget(config: { widgetId: string; tokenAuth: string }): Promise<Msg91Window> {
	if (widgetInit) return widgetInit;

	const container = ensureCaptchaContainer();
	const attempt = loadMsg91WidgetScript().then(async (msg91Window) => {
		if (typeof msg91Window.sendOtp !== "function") {
			msg91Window.initSendOTP?.({
				widgetId: config.widgetId,
				tokenAuth: config.tokenAuth,
				exposeMethods: true,
				captchaRenderId: CAPTCHA_CONTAINER_ID,
				success: () => {},
				failure: () => {},
			});
		}
		await waitUntilReady(msg91Window, container);
		return msg91Window;
	});
	widgetInit = attempt;
	attempt.catch(() => {
		if (widgetInit === attempt) widgetInit = null;
	});
	return attempt;
}
