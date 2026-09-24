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
/** The exact DOM node the widget was last initialized against - identity, not just its id string. */
let initializedContainer: HTMLElement | null = null;

// Init is script load + initSendOTP bootstrapping window.sendOtp + the captcha
// rendering into the container. Not bounded by a human (captcha challenges are
// tied to the sendOtp/verifyOtp calls themselves, confirmed live).
const WIDGET_INIT_TIMEOUT_MS = 30_000;
// How long to wait for the caller's captcha container to appear in the DOM (a
// dialog's portal content can mount a tick after the effect that asked for it).
const CONTAINER_WAIT_MS = 3_000;
// After initSendOTP, how long to wait for hCaptcha to render into the container
// before treating init as ready anyway (in case captcha is off for the account).
const CAPTCHA_RENDER_WAIT_MS = 6_000;
const POLL_MS = 100;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function waitForElement(id: string): Promise<HTMLElement | null> {
	const deadline = Date.now() + CONTAINER_WAIT_MS;
	for (;;) {
		const el = document.getElementById(id);
		if (el) return el;
		if (Date.now() >= deadline) return null;
		await sleep(POLL_MS);
	}
}

async function waitUntilReady(msg91Window: Msg91Window, container: HTMLElement | null): Promise<void> {
	const started = Date.now();
	for (;;) {
		const apiReady = typeof msg91Window.sendOtp === "function";
		const captchaRendered = !container || container.childElementCount > 0;
		if (apiReady && (captchaRendered || Date.now() - started >= CAPTCHA_RENDER_WAIT_MS)) return;
		if (Date.now() - started >= WIDGET_INIT_TIMEOUT_MS) {
			throw new Error("MSG91's OTP widget did not finish initializing in time. Please try again.");
		}
		await sleep(POLL_MS);
	}
}

/**
 * Loads the script (if needed) and (re)binds MSG91's widget to the caller's
 * captcha container, with `exposeMethods: true` so no verification popup ever
 * appears - callers drive `sendOtp`/`verifyOtp`/`retryOtp` on the resolved
 * window directly.
 *
 * WHY IT RE-RUNS PER CONTAINER (confirmed against the live widget with a
 * headless browser, not inferred): MSG91 mounts its hCaptcha widget as a
 * child of the `captchaRenderId` element at `initSendOTP` time, and never
 * again. `sendOtp`/`verifyOtp`/`retryOtp` are page-global on `window`, but the
 * captcha lives inside whatever container existed at init. When that element
 * is unmounted (switching sign-in tabs, closing and reopening the booking
 * dialog, toggling "Change number") the captcha is destroyed with it, and a
 * replacement container stays empty - `sendOtp` then waits forever on a
 * captcha that no longer exists. Calling `initSendOTP` again with the NEW
 * container re-renders the captcha there (verified repeatedly), so the cache
 * is keyed on the container node itself: same live node -> reuse, any other
 * node -> re-init. (An earlier version of this comment blamed a console
 * "hCaptcha was already rendered" warning for hangs; that warning also
 * appears on a clean first load and is harmless - the real hang then was
 * waiting on the wrong callback, see below.)
 *
 * `captchaContainerId` must be rendered by the caller (inline in its own
 * form); this waits briefly for it to appear. MSG91's docs pair
 * `exposeMethods: true` with `captchaRenderId` but never say what happens if
 * it is omitted - omitting it hung init forever.
 *
 * The top-level `success`/`failure` callbacks in this config fire on OTP
 * VERIFICATION completing (MSG91's docs: listening to both this and
 * `verifyOtp`'s own callback gives "duplicate events") - not on init - so they
 * are deliberate no-ops here. Readiness is instead `window.sendOtp` being a
 * function AND the captcha having rendered into the container (capped, in case
 * captcha is disabled for the account).
 *
 * Bounded by WIDGET_INIT_TIMEOUT_MS: every caller awaits this first, so an
 * unbounded wait here would hang all of them.
 */
export async function initializeMsg91Widget(config: {
	widgetId: string;
	tokenAuth: string;
	captchaContainerId: string;
}): Promise<Msg91Window> {
	const container = typeof document === "undefined" ? null : await waitForElement(config.captchaContainerId);

	// Same live node (or no container to bind to at all) -> reuse. No await between
	// this check and the assignment below, so concurrent callers can't double-init.
	if (widgetInit && (!container || (container === initializedContainer && container.isConnected))) {
		return widgetInit;
	}

	initializedContainer = container;
	const attempt = loadMsg91WidgetScript().then(async (msg91Window) => {
		msg91Window.initSendOTP?.({
			widgetId: config.widgetId,
			tokenAuth: config.tokenAuth,
			exposeMethods: true,
			captchaRenderId: config.captchaContainerId,
			success: () => {},
			failure: () => {},
		});
		await waitUntilReady(msg91Window, container);
		return msg91Window;
	});
	widgetInit = attempt;

	try {
		return await attempt;
	} catch (error) {
		if (widgetInit === attempt) {
			widgetInit = null;
			initializedContainer = null;
		}
		throw error;
	}
}
