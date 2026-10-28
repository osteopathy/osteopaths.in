import { useCallback, useEffect, useRef, useState } from "react";
import { getMsg91WidgetConfigFn } from "./functions";
import { describeMsg91Failure, isVerifyLimitReached } from "./msg91-errors";
import { attachCaptchaSlot, initializeMsg91Widget, showCaptchaAgain, type Msg91SendOtpResult } from "./msg91-widget";

export type Msg91WidgetStatus = "idle" | "sending" | "otp_sent" | "verifying" | "verified" | "error";

export type Msg91InitStatus = "idle" | "initializing" | "ready" | "error";

export type UseMsg91WidgetResult = {
	status: Msg91WidgetStatus;
	error: string | null;
	/**
	 * Separate from `status`: whether the widget itself (script load + any
	 * captcha challenge) has finished initializing. Callers should disable
	 * "Send OTP" and show a distinct "Preparing verification..." state while
	 * this is "initializing" - otherwise a click queues behind the same
	 * in-flight init and can time out with a confusing error if a captcha
	 * challenge hasn't been solved yet.
	 */
	initStatus: Msg91InitStatus;
	initError: string | null;
	/** The widget's access-token once `verifyOtp` succeeds - not itself proof of anything; the caller's server must re-verify it via `verifyMsg91AccessToken` before trusting it. */
	verifiedAccessToken: string | null;
	/**
	 * Render `<div ref={captchaSlotRef} />` wherever the captcha should appear in
	 * your form. MSG91's widget can only be initialized once per page and renders
	 * its captcha into one persistent container that is *moved* into whichever
	 * slot is mounted (and parked when none is) - so the captcha survives tab
	 * switches, dialog reopens and navigation instead of being destroyed with
	 * the surface that first showed it.
	 */
	captchaSlotRef: (node: HTMLDivElement | null) => (() => void) | void;
	sendOtp: (identifier: string) => Promise<void>;
	verifyOtp: (otp: string) => Promise<void>;
	retryOtp: (channel?: string | null) => Promise<void>;
	/** Re-attempts widget init after a failure - the init effect only runs on mount/`enabled` change, so this is the only recovery from initStatus "error" short of a full page reload. */
	retryInit: () => void;
	reset: () => void;
};

function toErrorMessage(error: unknown, fallback: string): string {
	return describeMsg91Failure(error).message ?? fallback;
}

const LIMIT_REACHED_MESSAGE = "Too many incorrect codes. Tick the human verification check, then send a new code.";

// Bounded by a human possibly needing to solve a captcha challenge triggered by
// the action itself (confirmed live: MSG91's captcha ties to sendOtp/verifyOtp,
// not to init), not by network latency - matches initializeMsg91Widget's own
// timeout. Without this, an unsolved captcha left sendOtp/verifyOtp/retryOtp
// waiting on callbacks that never fire, hanging indefinitely with no way out.
const OTP_ACTION_TIMEOUT_MS = 30_000;

function withTimeout<T>(promise: Promise<T>, message: string): Promise<T> {
	return new Promise<T>((resolve, reject) => {
		const timeout = setTimeout(() => reject(new Error(message)), OTP_ACTION_TIMEOUT_MS);
		promise.then(
			(value) => {
				clearTimeout(timeout);
				resolve(value);
			},
			(error: unknown) => {
				clearTimeout(timeout);
				reject(error);
			},
		);
	});
}

export type UseMsg91WidgetOptions = {
	/**
	 * Whether this instance should eagerly initialize (and render its captcha
	 * container, if the caller mounts it) as soon as the component mounts.
	 * Default true. Callers that only conditionally need OTP (e.g. the booking
	 * dialog, which renders the captcha div only when the provider requires it)
	 * must pass `false` when that condition doesn't hold - eager-initializing
	 * against a captcha container that was never rendered would hang forever.
	 */
	enabled?: boolean;
};

/** Reusable MSG91 OTP widget hook - usable standalone from any React tree, unaware of sign-in vs. booking. */
export function useMsg91Widget(options: UseMsg91WidgetOptions = {}): UseMsg91WidgetResult {
	const { enabled = true } = options;
	const [status, setStatus] = useState<Msg91WidgetStatus>("idle");
	const [error, setError] = useState<string | null>(null);
	const [initStatus, setInitStatus] = useState<Msg91InitStatus>("idle");
	const [initError, setInitError] = useState<string | null>(null);
	const [verifiedAccessToken, setVerifiedAccessToken] = useState<string | null>(null);
	const reqIdRef = useRef<string | undefined>(undefined);

	// React 19 ref callback with cleanup: adopt the persistent captcha container
	// into this slot on mount, park it again on unmount.
	const captchaSlotRef = useCallback((node: HTMLDivElement | null) => {
		if (!node) return;
		return attachCaptchaSlot(node);
	}, []);

	const ensureWidget = useCallback(async () => {
		const config = await getMsg91WidgetConfigFn();
		return initializeMsg91Widget(config);
	}, []);

	// Each init attempt (mount, or a manual retry) gets its own generation
	// number so a stale attempt's result can't clobber state after a newer
	// attempt started or the component unmounted.
	const initGeneration = useRef(0);

	const runInit = useCallback(() => {
		if (!enabled) return;
		const generation = ++initGeneration.current;
		setInitStatus("initializing");
		setInitError(null);
		ensureWidget()
			.then(() => {
				if (initGeneration.current === generation) setInitStatus("ready");
			})
			.catch((err: unknown) => {
				if (initGeneration.current !== generation) return;
				setInitStatus("error");
				setInitError(toErrorMessage(err, "Failed to prepare phone verification."));
			});
	}, [ensureWidget, enabled]);

	// Kick off widget init (script load + any captcha challenge) as soon as this
	// component mounts, not lazily on the first "Send OTP" click - otherwise the
	// user sees an unexplained delay/captcha appear mid-click instead of it being
	// ready by the time they've finished typing their phone number. Tracked via
	// initStatus (separate from the OTP-action status) so callers can disable
	// "Send OTP" and show a distinct "Preparing verification..." state instead
	// of letting a premature click queue behind this and risk timing out.
	useEffect(() => {
		runInit();
		return () => {
			initGeneration.current += 1;
		};
	}, [runInit]);

	const retryInit = useCallback(() => {
		runInit();
	}, [runInit]);

	const sendOtp = useCallback(async (identifier: string) => {
		setStatus("sending");
		setError(null);
		try {
			const widget = await ensureWidget();
			await withTimeout(
				new Promise<void>((resolve, reject) => {
					widget.sendOtp?.(
						identifier,
						(data: Msg91SendOtpResult) => {
							reqIdRef.current = typeof data?.reqId === "string" ? data.reqId : undefined;
							resolve();
						},
						(err: unknown) => reject(new Error(toErrorMessage(err, "Failed to send the OTP."))),
					);
				}),
				"Sending the OTP is taking too long - complete the check above if one appears, or try again.",
			);
			setStatus("otp_sent");
		} catch (err) {
			setStatus("error");
			setError(toErrorMessage(err, "Failed to send the OTP."));
			throw err;
		}
	}, [ensureWidget]);

	const verifyOtp = useCallback(async (otp: string) => {
		setStatus("verifying");
		setError(null);
		try {
			const widget = await ensureWidget();
			const accessToken = await withTimeout(
				new Promise<string>((resolve, reject) => {
					widget.verifyOtp?.(
						otp,
						(data: Msg91SendOtpResult) => {
							const token = typeof data?.message === "string" ? data.message : undefined;
							if (!token) {
								reject(new Error("MSG91 did not return an access-token."));
								return;
							}
							resolve(token);
						},
						(err: unknown) => reject(new Error(toErrorMessage(err, "Incorrect OTP."))),
						reqIdRef.current,
					);
				}),
				"Verifying is taking too long. Please try again.",
			);
			setVerifiedAccessToken(accessToken);
			setStatus("verified");
		} catch (err) {
			setStatus("error");
			if (isVerifyLimitReached(describeMsg91Failure(err))) {
				// MSG91 takes no more codes for this request. Start over at "send": forget the request and
				// bring the human check back, since asking for a new code needs it ticked again.
				reqIdRef.current = undefined;
				setError(LIMIT_REACHED_MESSAGE);
				showCaptchaAgain();
			} else {
				setError(toErrorMessage(err, "Incorrect OTP."));
			}
			throw err;
		}
	}, [ensureWidget]);

	const retryOtp = useCallback(async (channel: string | null = null) => {
		setStatus("sending");
		setError(null);
		try {
			const widget = await ensureWidget();
			await withTimeout(
				new Promise<void>((resolve, reject) => {
					widget.retryOtp?.(
						channel,
						(data: Msg91SendOtpResult) => {
							if (typeof data?.reqId === "string") reqIdRef.current = data.reqId;
							resolve();
						},
						(err: unknown) => reject(new Error(toErrorMessage(err, "Failed to resend the OTP."))),
						reqIdRef.current,
					);
				}),
				"Resending the OTP is taking too long - complete the check above if one appears, or try again.",
			);
			setStatus("otp_sent");
		} catch (err) {
			setStatus("error");
			if (isVerifyLimitReached(describeMsg91Failure(err))) {
				reqIdRef.current = undefined;
				setError(LIMIT_REACHED_MESSAGE);
				showCaptchaAgain();
			} else {
				setError(toErrorMessage(err, "Failed to resend the OTP."));
			}
			throw err;
		}
	}, [ensureWidget]);

	const reset = useCallback(() => {
		setStatus("idle");
		setError(null);
		setVerifiedAccessToken(null);
		reqIdRef.current = undefined;
	}, []);

	return { status, error, initStatus, initError, verifiedAccessToken, captchaSlotRef, sendOtp, verifyOtp, retryOtp, retryInit, reset };
}
