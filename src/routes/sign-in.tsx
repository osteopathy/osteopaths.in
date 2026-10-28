import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { authClient } from "#/lib/auth-client";
import { visibleServicesQueryOptions } from "#/features/services/directory.query-options";
import { Button } from "#/components/ui/button";
import { Label } from "#/components/ui/label";
import { NativeSelect, NativeSelectOption } from "#/components/ui/native-select";
import Form from "#/components/form";
import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card";
import { ArrowRight01Icon, UserAdd01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useMsg91Widget } from "#/features/otp/use-msg91-widget";
import { Msg91InitStatusMessage } from "#/features/otp/msg91-init-status";
import { normalizePhoneDigits } from "#/lib/phone";
import { PhoneInput } from "#/components/reui/phone-input";
import { isValidPhoneNumber } from "react-phone-number-input";

const NO_ACCOUNT_FOR_PHONE_MESSAGE = "No account is linked to this mobile number. Sign in with your email and password first, then add this number under Settings, or create an account below.";

export const Route = createFileRoute("/sign-in")({
	// Starts the DNS+TLS handshake to MSG91 as soon as this route's document is
	// sent, rather than only once the phone tab's effect runs client-side.
	head: () => ({
		meta: [
			{ title: "Sign in to your osteopath account | Osteopaths.in" },
			{
				name: "description",
				content: "Sign in to Osteopaths.in with the email and password, or the mobile number, you registered with. New here? Create your osteopath profile first.",
			},
		],
		links: [{ rel: "preconnect", href: "https://verify.msg91.com" }],
	}),
	component: SignInPage
});

const signInFields = {
	email: {
		type: "text",
		label: "Email address",
		required: true,
		placeholder: "The email you registered with",
		validator: (value) => {
			const normalized = String(value ?? "").trim();
			if (!normalized) {
				return "Email is required.";
			}

			return /.+@.+\..+/.test(normalized)
				? true
				: "Please enter a valid email address.";
		},
		validateOn: ["blur", "submit"]
	},
	password: {
		type: "text",
		variant: "password",
		label: "Password",
		required: true,
		minLength: 8,
		validateOn: ["blur", "submit"]
	}
} as const satisfies FieldRecord;

const signInSchema = defineForm(signInFields);
type SignInValues = (typeof signInSchema)["~standard"]["types"]["output"];

function SignInPage() {
	const navigate = useNavigate();
	const { data: session, isPending: sessionPending } = authClient.useSession();
	const [submitting, setSubmitting] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [pickedService, setPickedService] = useState("");
	const { data: services = [], isPending: servicesPending } = useQuery(visibleServicesQueryOptions());
	// `retired` Services stay visible in the directory but no longer accept new
	// applications, so only `active` ones can be applied to.
	const applyableServices = services.filter((service) => service.status === "active");
	const selectedService = pickedService || (applyableServices.length === 1 ? applyableServices[0].slug : "");
	const [method, setMethod] = useState<"email" | "phone">("email");
	const otp = useMsg91Widget({ enabled: method === "phone" });
	const [phoneValue, setPhoneValue] = useState("");
	const [otpCode, setOtpCode] = useState("");
	const [phoneErrorMessage, setPhoneErrorMessage] = useState<string | null>(null);
	const [phoneSubmitting, setPhoneSubmitting] = useState(false);

	useEffect(() => {
		if (!sessionPending && session?.user) {
			void navigate({ to: "/$service/dashboard", params: { service: "osteopathy" } });
		}
	}, [navigate, session?.user, sessionPending]);

	async function handlePhoneSignIn() {
		if (otp.status !== "verified" || !otp.verifiedAccessToken) return;
		setPhoneSubmitting(true);
		setPhoneErrorMessage(null);
		try {
			const result = await authClient.phoneNumber.verify({
				phoneNumber: normalizePhoneDigits(phoneValue),
				code: otp.verifiedAccessToken,
			});

			if (result?.error) {
				setPhoneErrorMessage(
					result.error.message === "Failed to update user"
						? NO_ACCOUNT_FOR_PHONE_MESSAGE
						: result.error.message || "Unable to sign in.",
				);
				// The token was spent on this attempt; clicking again would send MSG91 a dead one.
				otp.reset();
				return;
			}

			await navigate({ to: "/$service/dashboard", params: { service: "osteopathy" } });
		} catch (error) {
			setPhoneErrorMessage(error instanceof Error ? error.message : "Unable to sign in.");
			otp.reset();
		} finally {
			setPhoneSubmitting(false);
		}
	}

	async function handleSubmit(data: SignInValues) {
		setSubmitting(true);
		setErrorMessage(null);

		try {
			const result = await authClient.signIn.email({
				email: data.email.trim(),
				password: data.password,
			});

			if (result?.error) {
				setErrorMessage(result.error.message || "Unable to sign in.");
				return;
			}

			await navigate({ to: "/$service/dashboard", params: { service: "osteopathy" } });
		} catch (error) {
			setErrorMessage(error instanceof Error ? error.message : "Unable to sign in.");
		} finally {
			setSubmitting(false);
		}
	}

	return (
		<main className="page-wrap flex flex-1 items-center px-4 py-12 sm:py-16">
			<section className="mx-auto w-full max-w-md">
				<Card className="w-full border-border/70 shadow-xl shadow-black/5">
					<CardHeader className="gap-3 pb-5">
						<CardTitle className="text-2xl">Sign in to your osteopath account</CardTitle>
						<CardDescription>For osteopaths who already have an account. Use the email or mobile number you registered with.</CardDescription>
					</CardHeader>
					<CardContent className="space-y-6">
						<div className="flex gap-2 rounded-xl bg-muted p-1">
							<button
								type="button"
								onClick={() => setMethod("email")}
								className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${method === "email" ? "bg-background shadow" : "text-muted-foreground"}`}
							>
								Email &amp; password
							</button>
							<button
								type="button"
								onClick={() => setMethod("phone")}
								className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${method === "phone" ? "bg-background shadow" : "text-muted-foreground"}`}
							>
								Mobile OTP
							</button>
						</div>

						{method === "email" ? (
							<Form fields={signInFields} onSubmit={handleSubmit} className="space-y-4">
								{errorMessage ? (
									<p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
										{errorMessage}
									</p>
								) : null}

								<Button type="submit" className="w-full" disabled={submitting}>
									{submitting ? "Signing in..." : "Sign in"}
								</Button>
							</Form>
						) : (
							<div className="space-y-4">
								<label className="block text-sm">
									<span className="mb-1 block font-medium text-foreground">Mobile number</span>
										<span className="mb-2 block text-xs text-muted-foreground">Use the mobile number saved on your account. We&apos;ll text you a one-time code.</span>
									<PhoneInput
										value={phoneValue}
										onChange={(nextValue) => setPhoneValue(nextValue ?? "")}
										disabled={otp.status === "otp_sent" || otp.status === "verifying" || otp.status === "verified"}
										defaultCountry="IN"
										placeholder="90000 00000"
									/>
									{phoneValue.trim() && !isValidPhoneNumber(phoneValue) ? (
										<span className="mt-1 block text-xs text-destructive">Enter a valid phone number.</span>
									) : null}
								</label>

								<div ref={otp.captchaSlotRef} />

								{otp.initStatus === "initializing" || otp.initStatus === "error" ? (
									<Msg91InitStatusMessage otp={otp} />
								) : otp.status === "verified" ? (
									<p className="text-sm font-medium text-emerald-700">Phone number verified.</p>
								) : otp.status === "otp_sent" || otp.status === "verifying" ? (
									<div className="flex items-end gap-2">
										<label className="flex-1 text-sm">
											<span className="mb-1 block font-medium text-foreground">One-time code (OTP) sent to your phone</span>
											<input
												type="text"
												inputMode="numeric"
												value={otpCode}
												onChange={(event) => setOtpCode(event.target.value)}
												className="h-11 w-full rounded-md border border-border bg-background px-3"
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
									<Button type="button" disabled={!isValidPhoneNumber(phoneValue || "") || otp.status === "sending" || otp.initStatus !== "ready"} onClick={() => void otp.sendOtp(normalizePhoneDigits(phoneValue)).catch(() => undefined)}>
										{otp.status === "sending" ? "Sending..." : "Send OTP"}
									</Button>
								)}

								{(otp.error || phoneErrorMessage) ? (
									<p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
										{phoneErrorMessage ?? otp.error}
									</p>
								) : null}

								{otp.status === "verified" ? (
									<Button type="button" className="w-full" disabled={phoneSubmitting} onClick={() => void handlePhoneSignIn()}>
										{phoneSubmitting ? "Signing in..." : "Sign in"}
									</Button>
								) : null}
							</div>
						)}

						<div className="border-t border-border/70 pt-5">
							<div className="flex items-start gap-3">
								<div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
									<HugeiconsIcon icon={UserAdd01Icon} strokeWidth={2} className="size-5" />
								</div>
								<div className="min-w-0 flex-1">
									<p className="font-semibold text-foreground">Don&apos;t have an account yet?</p>
									<p className="mt-1 text-sm leading-relaxed text-muted-foreground">You can&apos;t sign in until you&apos;ve registered. Create your profile and apply to join, it only takes a few minutes.</p>
								</div>
							</div>
							<div className="mt-4 space-y-1.5">
								<Label htmlFor="sign-in-service">Choose a service</Label>
								<NativeSelect
									id="sign-in-service"
									className="w-full"
									value={selectedService}
									disabled={servicesPending || applyableServices.length === 0}
									onChange={(event) => setPickedService(event.target.value)}
								>
									<NativeSelectOption value="">
										{servicesPending ? "Loading services…" : applyableServices.length ? "Select a service" : "No services are open right now"}
									</NativeSelectOption>
									{applyableServices.map((service) => (
										<NativeSelectOption key={service.slug} value={service.slug}>{service.name}</NativeSelectOption>
									))}
								</NativeSelect>
							</div>
							<Button
								type="button"
								variant="secondary"
								className="mt-3 w-full justify-between"
								disabled={!selectedService}
								onClick={() => void navigate({ to: "/$service/onboarding", params: { service: selectedService } })}
							>
								Create your account
								<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
							</Button>
						</div>
					</CardContent>
				</Card>
			</section>
		</main>
	);
}
