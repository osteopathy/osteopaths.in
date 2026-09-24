import { cn } from "#/lib/utils";
import { Button } from "#/components/ui/button";
import type { UseMsg91WidgetResult } from "./use-msg91-widget";

export type Msg91InitStatusProps = {
	otp: Pick<UseMsg91WidgetResult, "initStatus" | "initError" | "status" | "retryInit">;
	className?: string;
};

/**
 * Shared "Preparing verification..." / init-error+Retry UI for every OTP
 * surface (sign-in, settings, booking).
 *
 * Also shown during `status === "sending"`, not just `initStatus ===
 * "initializing"`: MSG91's captcha challenge (invisible hCaptcha) appears to
 * be tied to the actual `sendOtp()` call, not widget init - confirmed by live
 * testing (the button was clickable and "sending" started before any captcha
 * had a chance to resolve, with no indication one might be about to appear).
 */
export function Msg91InitStatusMessage({ otp, className }: Msg91InitStatusProps) {
	if (otp.initStatus === "initializing" || otp.status === "sending") {
		return (
			<p className={cn("text-sm text-muted-foreground", className)} role="status">
				Preparing verification... complete the check above if one appears.
			</p>
		);
	}

	if (otp.initStatus === "error") {
		return (
			<div className={cn("flex items-center justify-between gap-3 text-sm text-destructive", className)}>
				<span>{otp.initError}</span>
				<Button type="button" size="sm" variant="outline" onClick={() => otp.retryInit()}>Retry</Button>
			</div>
		);
	}

	return null;
}
