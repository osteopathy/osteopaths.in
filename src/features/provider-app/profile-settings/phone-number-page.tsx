import { useState } from "react";
import { authClient } from "#/lib/auth-client";
import { Button } from "#/components/ui/button";
import { useMsg91Widget } from "#/features/otp/use-msg91-widget";
import { Msg91InitStatusMessage } from "#/features/otp/msg91-init-status";
import { normalizePhoneDigits } from "#/lib/phone";
import { PhoneInput } from "#/components/reui/phone-input";
import { isValidPhoneNumber } from "react-phone-number-input";

export function PhoneNumberPage() {
	const { data: session, isPending: sessionPending } = authClient.useSession();
	const verifiedPhone = session?.user?.phoneNumberVerified ? session.user.phoneNumber : null;
	const [changing, setChanging] = useState(false);
	const showForm = !verifiedPhone || changing;
	const otp = useMsg91Widget({ enabled: !sessionPending && showForm });
	const [phoneValue, setPhoneValue] = useState("");
	const [otpCode, setOtpCode] = useState("");
	const [saveError, setSaveError] = useState<string | null>(null);
	const [saving, setSaving] = useState(false);
	const isCurrentNumber = Boolean(verifiedPhone) && normalizePhoneDigits(phoneValue) === normalizePhoneDigits(verifiedPhone ?? "");

	function cancelChange() {
		otp.reset();
		setPhoneValue("");
		setOtpCode("");
		setSaveError(null);
		setChanging(false);
	}

	async function saveVerifiedPhone() {
		if (otp.status !== "verified" || !otp.verifiedAccessToken) return;
		setSaving(true);
		setSaveError(null);
		try {
			const result = await authClient.phoneNumber.verify({
				phoneNumber: normalizePhoneDigits(phoneValue),
				code: otp.verifiedAccessToken,
				updatePhoneNumber: true,
			});

			if (result?.error) {
				setSaveError(
					result.error.message === "Phone number already exists"
						? "This phone number is already verified on a different account."
						: result.error.message || "Unable to save this phone number.",
				);
				// The token was spent on this attempt; saving again would send MSG91 a dead one.
				otp.reset();
				return;
			}

			otp.reset();
			setPhoneValue("");
			setOtpCode("");
			setChanging(false);
		} catch (error) {
			setSaveError(error instanceof Error ? error.message : "Unable to save this phone number.");
		} finally {
			setSaving(false);
		}
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Account security</p>
				<h1 className="mt-1 text-xl font-semibold">Phone number</h1>
				<p className="mt-1 text-sm text-muted-foreground">Verify a phone number to sign in with OTP instead of your password.</p>

				{sessionPending ? (
					<p className="mt-4 text-sm text-muted-foreground" role="status">Loading...</p>
				) : !showForm ? (
					<div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-950">
						<div>
							<p className="font-semibold">Verified: {/^\d+$/.test(verifiedPhone ?? "") ? `+${verifiedPhone}` : verifiedPhone}</p>
							<p className="mt-1 text-emerald-900">Phone sign-in is available for this account.</p>
						</div>
						<Button type="button" size="sm" variant="outline" onClick={() => setChanging(true)}>Change number</Button>
					</div>
				) : (
					<div className="mt-4 space-y-4">
						{changing ? (
							<p className="text-sm text-muted-foreground">Enter your new number and verify it with a one-time code. Your current number keeps working until the new one is saved.</p>
						) : null}
						<label className="block max-w-sm text-sm">
							<span className="mb-1 block font-medium text-foreground">{changing ? "New phone number" : "Phone number"}</span>
							<PhoneInput
								value={phoneValue}
								onChange={(nextValue) => setPhoneValue(nextValue ?? "")}
								disabled={otp.status === "otp_sent" || otp.status === "verifying" || otp.status === "verified"}
								defaultCountry="IN"
								placeholder="90000 00000"
							/>
							{phoneValue.trim() && !isValidPhoneNumber(phoneValue) ? (
								<span className="mt-1 block text-xs text-red-700">Enter a valid phone number.</span>
							) : isCurrentNumber ? (
								<span className="mt-1 block text-xs text-red-700">This is already your verified number.</span>
							) : null}
						</label>

						<div ref={otp.captchaSlotRef} />

						{otp.initStatus === "initializing" || otp.initStatus === "error" ? (
							<Msg91InitStatusMessage otp={otp} />
						) : otp.status === "verified" ? (
							<p className="text-sm font-medium text-emerald-700">Phone number verified. Save to finish.</p>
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
							<Button type="button" disabled={!isValidPhoneNumber(phoneValue || "") || isCurrentNumber || otp.status === "sending" || otp.initStatus !== "ready"} onClick={() => void otp.sendOtp(normalizePhoneDigits(phoneValue)).catch(() => undefined)}>
								{otp.status === "sending" ? "Sending..." : "Send OTP"}
							</Button>
						)}

						{(otp.error || saveError) ? (
							<p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{saveError ?? otp.error}</p>
						) : null}

						{otp.status === "verified" ? (
							<Button type="button" onClick={() => void saveVerifiedPhone()} disabled={saving}>
								{saving ? "Saving..." : "Save phone number"}
							</Button>
						) : null}

						{changing ? (
							<Button type="button" variant="ghost" onClick={cancelChange} disabled={saving}>Cancel</Button>
						) : null}
					</div>
				)}
			</section>
		</main>
	);
}
