import { useEffect, useState } from "react";
import { isValidPhoneNumber } from "react-phone-number-input";
import { Button } from "#/components/ui/button";
import { PhoneInput } from "#/components/reui/phone-input";
import { Msg91InitStatusMessage } from "#/features/otp/msg91-init-status";
import { useMsg91Widget } from "#/features/otp/use-msg91-widget";
import { normalizePhoneDigits } from "#/lib/phone";

export type VerifiedOnboardingPhone = {
	/** Digits-only, matching what better-auth's phoneNumber plugin stores and looks up. */
	phone: string;
	/** MSG91's access-token - only proves anything once round-tripped through the server-side verify. */
	accessToken: string;
};

type OnboardingPhoneVerificationProps = {
	/** A phone already verified on the signed-in account - shown read-only, nothing to do. */
	accountVerifiedPhone: string | null;
	verified: VerifiedOnboardingPhone | null;
	onVerified: (value: VerifiedOnboardingPhone) => void;
	onClear: () => void;
	error: string | null;
};

/**
 * The account's official mobile number, used to sign in with a one-time code.
 * Deliberately separate from the "Public contact phone" collected later in
 * onboarding (which patients see) - this one is a private account credential,
 * so it isn't part of the application payload; it is attached to the account
 * via better-auth's phoneNumber plugin right after signup.
 */
export function OnboardingPhoneVerification({
	accountVerifiedPhone,
	verified,
	onVerified,
	onClear,
	error,
}: OnboardingPhoneVerificationProps) {
	const needsVerification = !accountVerifiedPhone && !verified;
	const otp = useMsg91Widget({ enabled: needsVerification });
	const [phoneValue, setPhoneValue] = useState("");
	const [otpCode, setOtpCode] = useState("");

	useEffect(() => {
		if (verified || otp.status !== "verified" || !otp.verifiedAccessToken) return;
		onVerified({ phone: normalizePhoneDigits(phoneValue), accessToken: otp.verifiedAccessToken });
	}, [verified, otp.status, otp.verifiedAccessToken, phoneValue, onVerified]);

	function changeNumber() {
		otp.reset();
		setOtpCode("");
		onClear();
	}

	const shownPhone = accountVerifiedPhone ?? (verified ? `+${verified.phone}` : null);

	return (
		<div className="space-y-3 rounded-xl border border-border/60 bg-muted/30 p-4">
			<div>
				<p className="text-sm font-medium text-foreground">Official mobile number</p>
				<p className="mt-1 text-xs text-muted-foreground">
					This is the number you&apos;ll use to sign in with a one-time code (OTP). It stays private and won&apos;t be shown on your profile.
				</p>
			</div>

			{shownPhone ? (
				<div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-950">
					<span className="font-semibold">Verified: {shownPhone}</span>
					{!accountVerifiedPhone ? (
						<Button type="button" size="sm" variant="outline" onClick={changeNumber}>Change</Button>
					) : null}
				</div>
			) : (
				<div className="space-y-3">
					<label className="block max-w-sm text-sm">
						<PhoneInput
							value={phoneValue}
							onChange={(nextValue) => setPhoneValue(nextValue ?? "")}
							disabled={otp.status === "otp_sent" || otp.status === "verifying"}
							defaultCountry="IN"
							placeholder="90000 00000"
						/>
						{phoneValue.trim() && !isValidPhoneNumber(phoneValue) ? (
							<span className="mt-1 block text-xs text-red-700">Enter a valid phone number.</span>
						) : null}
					</label>

					<div id={otp.captchaContainerId} />

					{otp.initStatus === "initializing" || otp.initStatus === "error" ? (
						<Msg91InitStatusMessage otp={otp} />
					) : otp.status === "otp_sent" || otp.status === "verifying" ? (
						<div className="flex items-end gap-2">
							<label className="text-sm">
								<span className="mb-1 block font-medium text-foreground">Enter OTP</span>
								<input
									type="text"
									inputMode="numeric"
									value={otpCode}
									onChange={(event) => setOtpCode(event.target.value)}
									className="h-11 w-full max-w-40 rounded-md border border-border bg-background px-3"
								/>
							</label>
							<Button type="button" disabled={!otpCode.trim() || otp.status === "verifying"} onClick={() => void otp.verifyOtp(otpCode.trim()).catch(() => undefined)}>
								{otp.status === "verifying" ? "Verifying..." : "Verify"}
							</Button>
							<Button type="button" variant="outline" onClick={() => void otp.retryOtp().catch(() => undefined)}>
								Resend
							</Button>
						</div>
					) : (
						<Button
							type="button"
							disabled={!isValidPhoneNumber(phoneValue || "") || otp.status === "sending" || otp.initStatus !== "ready"}
							onClick={() => void otp.sendOtp(normalizePhoneDigits(phoneValue)).catch(() => undefined)}
						>
							{otp.status === "sending" ? "Sending..." : "Send OTP"}
						</Button>
					)}

					{otp.error ? <p className="text-sm text-red-700">{otp.error}</p> : null}
				</div>
			)}

			{error ? <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
		</div>
	);
}
