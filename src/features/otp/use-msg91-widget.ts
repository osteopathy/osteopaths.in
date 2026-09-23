import { useCallback, useRef, useState } from "react";
import { getMsg91WidgetConfigFn } from "./functions";
import { initializeMsg91Widget, type Msg91SendOtpResult } from "./msg91-widget";

export type Msg91WidgetStatus = "idle" | "sending" | "otp_sent" | "verifying" | "verified" | "error";

export type UseMsg91WidgetResult = {
	status: Msg91WidgetStatus;
	error: string | null;
	/** The widget's access-token once `verifyOtp` succeeds - not itself proof of anything; the caller's server must re-verify it via `verifyMsg91AccessToken` before trusting it. */
	verifiedAccessToken: string | null;
	sendOtp: (identifier: string) => Promise<void>;
	verifyOtp: (otp: string) => Promise<void>;
	retryOtp: (channel?: string | null) => Promise<void>;
	reset: () => void;
};

function toErrorMessage(error: unknown, fallback: string): string {
	if (error instanceof Error) return error.message;
	if (typeof error === "string") return error;
	return fallback;
}

/** Reusable MSG91 OTP widget hook - usable standalone from any React tree, unaware of sign-in vs. booking. */
export function useMsg91Widget(): UseMsg91WidgetResult {
	const [status, setStatus] = useState<Msg91WidgetStatus>("idle");
	const [error, setError] = useState<string | null>(null);
	const [verifiedAccessToken, setVerifiedAccessToken] = useState<string | null>(null);
	const reqIdRef = useRef<string | undefined>(undefined);

	const ensureWidget = useCallback(async () => {
		const config = await getMsg91WidgetConfigFn();
		return initializeMsg91Widget(config);
	}, []);

	const sendOtp = useCallback(async (identifier: string) => {
		setStatus("sending");
		setError(null);
		try {
			const widget = await ensureWidget();
			await new Promise<void>((resolve, reject) => {
				widget.sendOtp?.(
					identifier,
					(data: Msg91SendOtpResult) => {
						reqIdRef.current = typeof data?.reqId === "string" ? data.reqId : undefined;
						resolve();
					},
					(err: unknown) => reject(new Error(toErrorMessage(err, "Failed to send the OTP."))),
				);
			});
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
			const accessToken = await new Promise<string>((resolve, reject) => {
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
			});
			setVerifiedAccessToken(accessToken);
			setStatus("verified");
		} catch (err) {
			setStatus("error");
			setError(toErrorMessage(err, "Incorrect OTP."));
			throw err;
		}
	}, [ensureWidget]);

	const retryOtp = useCallback(async (channel: string | null = null) => {
		setStatus("sending");
		setError(null);
		try {
			const widget = await ensureWidget();
			await new Promise<void>((resolve, reject) => {
				widget.retryOtp?.(
					channel,
					(data: Msg91SendOtpResult) => {
						if (typeof data?.reqId === "string") reqIdRef.current = data.reqId;
						resolve();
					},
					(err: unknown) => reject(new Error(toErrorMessage(err, "Failed to resend the OTP."))),
					reqIdRef.current,
				);
			});
			setStatus("otp_sent");
		} catch (err) {
			setStatus("error");
			setError(toErrorMessage(err, "Failed to resend the OTP."));
			throw err;
		}
	}, [ensureWidget]);

	const reset = useCallback(() => {
		setStatus("idle");
		setError(null);
		setVerifiedAccessToken(null);
		reqIdRef.current = undefined;
	}, []);

	return { status, error, verifiedAccessToken, sendOtp, verifyOtp, retryOtp, reset };
}
