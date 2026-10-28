import { PHONE_VERIFICATION_EXPIRED_MESSAGE } from "#/features/otp/verification-messages";
import { useEffect, useMemo, useRef, useState } from "react";
import { addDefaultValues } from "#/components/form/helpers";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import Form from "#/components/form";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { createPublicBookingFn, getPublicBookingAvailabilityFn } from "./public-booking.functions";
import { createRazorpayRouteOrderFn, verifyRazorpayCheckoutFn } from "../payments/razorpay-route.functions";
import { createPublicBookingFields } from "./public-booking.form";
import { loadRazorpayCheckout, resolvePublicBookingPaymentState } from "./public-booking-payment";
import { publicBookingSetupState } from "./public-booking-setup";
import type { PublicBookingResult } from "./public-booking.server";
import type { ProviderBookingDeliveryMode, ProviderBookingVerificationMode } from "./types";
import { useMsg91Widget } from "#/features/otp/use-msg91-widget";
import { Msg91InitStatusMessage } from "#/features/otp/msg91-init-status";
import { normalizePhoneDigits } from "#/lib/phone";
import { isValidPhoneNumber } from "react-phone-number-input";

type BookingService = {
	id: string;
	name: string;
	durationMinutes: number;
	price: number;
	isPriceSharedByProvider: boolean;
	currency: string;
};

type PublicBookingDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	services: BookingService[];
	practitionerName: string;
	clinicName: string;
	providerUsername: string;
	providerTimezone: string;
	deliveryMode: ProviderBookingDeliveryMode;
	verificationMode: ProviderBookingVerificationMode;
	supportPhone?: string | null;
	supportEmail?: string | null;
};

function formatPrice(price: number, currency: string, isPriceSharedByProvider = false) {
	if (isPriceSharedByProvider) return "Price shared by provider";
	return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(price);
}

export function PublicBookingDialog({
	open,
	onOpenChange,
	services,
	practitionerName,
	clinicName,
	providerUsername,
	providerTimezone,
	deliveryMode,
	verificationMode,
	supportPhone,
	supportEmail,
}: PublicBookingDialogProps) {
	const { onSubmit, error, formErrors, isPending } = useFormServerMutation(createPublicBookingFn);
	// Gated on `open` too, not just verificationMode: this dialog mounts
	// unconditionally on the profile page with open initially false, and its
	// captcha container lives inside ResponsiveFormOverlay's Dialog/Drawer
	// content, which isn't in the DOM until the dialog actually opens -
	// eager-initializing before then would target a container that doesn't
	// exist yet.
	const otp = useMsg91Widget({ enabled: open && verificationMode === "otp_required" });
	const [phoneValue, setPhoneValue] = useState("");
	const [otpCode, setOtpCode] = useState("");
	const [otpVerifiedPhone, setOtpVerifiedPhone] = useState<string | null>(null);
	const otpRequired = verificationMode === "otp_required";
	const isPhoneVerified = otp.status === "verified" && otpVerifiedPhone === phoneValue;
	// If MSG91 refused the token (expired or already used), drop it so the person verifies again
	// instead of submitting the same dead token each time.
	useEffect(() => {
		if (error !== PHONE_VERIFICATION_EXPIRED_MESSAGE) return;
		setOtpCode("");
		setOtpVerifiedPhone(null);
		otp.reset();
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [error]);
	const getAvailability = useServerFn(getPublicBookingAvailabilityFn);
	const createPaymentOrder = useServerFn(createRazorpayRouteOrderFn);
	const verifyPayment = useServerFn(verifyRazorpayCheckoutFn);
	const setupState = publicBookingSetupState(services);
	const hasOfferings = setupState === "ready";
	const submissionKey = useRef<string | null>(null);
	const [resultMessage, setResultMessage] = useState<string | null>(null);
	const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
	const [whatsappHandoffComplete, setWhatsappHandoffComplete] = useState(false);
	const [bookingResult, setBookingResult] = useState<PublicBookingResult | null>(null);
	const [paymentMessage, setPaymentMessage] = useState<string | null>(null);
	const [receiptCapability, setReceiptCapability] = useState<string | null>(null);
	const [receiptPaymentId, setReceiptPaymentId] = useState<string | null>(null);
	const [isPaymentPending, setIsPaymentPending] = useState(false);
	const [selectedServiceId, setSelectedServiceId] = useState(services[0]?.id ?? "");
	const [selectedLocationId, setSelectedLocationId] = useState<string | undefined>();
	const [bookableLocations, setBookableLocations] = useState<Array<{ id: string; name: string; address: string }>>([]);
	const [selectedDate, setSelectedDate] = useState<string | undefined>();
	const [availabilityStartDate, setAvailabilityStartDate] = useState<string | undefined>();
	const whatsappHandoffStorageKey = `public-booking-whatsapp-handoff:${providerUsername}`;
	const { data: availability, error: availabilityError, isLoading: availabilityLoading, refetch } = useQuery({
		queryKey: ["public-booking-availability", providerUsername, selectedLocationId, selectedServiceId, availabilityStartDate],
		queryFn: () => getAvailability({ data: {
			providerUsername,
			locationId: selectedLocationId,
			offeringId: selectedServiceId || undefined,
			startDate: availabilityStartDate,
		} }),
		enabled: open && hasOfferings,
		staleTime: 30_000,
	});
	useEffect(() => {
		if (typeof window === "undefined") return;
		const stored = window.sessionStorage.getItem(whatsappHandoffStorageKey);
		if (!stored) return;
		window.sessionStorage.removeItem(whatsappHandoffStorageKey);
		try {
			const handoff = JSON.parse(stored) as { createdAt?: number };
			if (!handoff.createdAt || Date.now() - handoff.createdAt > 24 * 60 * 60_000) return;
			setBookingResult({ mode: "wa_redirect", whatsappNumber: null, appointment: null, deliveryStatus: "sent", paymentCapability: null, replayed: false });
			setWhatsappHandoffComplete(true);
			setResultMessage("Your request was sent to WhatsApp. The practice can now follow up with you there.");
			onOpenChange(true);
		} catch {
			// Ignore malformed session state and leave the booking form available.
		}
	}, [onOpenChange, whatsappHandoffStorageKey]);
	useEffect(() => {
		if (availability?.locationMode === "multiple" && availability.locations.length) {
			setBookableLocations((locations) => locations.length ? locations : availability.locations);
			if (!selectedLocationId && availability.locations.length === 1) {
				setSelectedLocationId(availability.locations[0].id);
			}
		}
	}, [availability, selectedLocationId]);
	useEffect(() => {
		const availabilityMatchesLocation = availability?.locationMode !== "multiple"
			|| availability.locations[0]?.id === selectedLocationId;
		if (availabilityMatchesLocation && availability?.offerings.length && !availability.offerings.some((offering) => offering.id === selectedServiceId)) {
			setSelectedServiceId(availability.offerings[0].id);
		}
	}, [availability, selectedLocationId, selectedServiceId]);
	const activeServices = availability?.offerings ?? services;
	const selectedService = activeServices.find((service) => service.id === selectedServiceId) ?? activeServices[0];
	const fieldsAvailability: { timezone?: string; dates: Array<{ value: string; label: string; times: string[] }> } = availabilityLoading
		? { timezone: availability?.timezone, dates: [] }
		: (availability ?? { dates: [] });
	const availableDate = fieldsAvailability.dates.find((date) => date.value === selectedDate) ?? fieldsAvailability.dates[0];
	const fields = useMemo(
		() => createPublicBookingFields(
			activeServices,
			fieldsAvailability,
			availableDate?.value,
			bookableLocations,
			selectedLocationId,
			availability?.locationMode === "multiple",
			availabilityLoading,
		),
		[activeServices, availability, availabilityLoading, fieldsAvailability, availableDate?.value, bookableLocations, selectedLocationId],
	);
	// The form is rebuilt when the location, Offering or date changes, so what the person has already
	// typed is kept here and put back as the new form's starting values.
	const typedDetails = useRef<{ name?: string; phone?: string; email?: string; notes?: string }>({});
	const formKey = `${selectedLocationId ?? ""}:${selectedService?.id ?? ""}:${availableDate?.value ?? ""}:${availability ? "ready" : "loading"}`;
	const keptFields = useMemo(
		() => addDefaultValues(fields.fields, { ...typedDetails.current } as never),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[fields.fields, formKey],
	);
	const handleOpenChange = (nextOpen: boolean) => {
		if (!nextOpen) {
			submissionKey.current = null;
			setResultMessage(null);
			setWhatsappUrl(null);
			setWhatsappHandoffComplete(false);
			setPaymentMessage(null);
			setIsPaymentPending(false);
			setBookingResult(null);
			setSelectedLocationId(undefined);
			setBookableLocations([]);
			setSelectedServiceId(services[0]?.id ?? "");
			setSelectedDate(undefined);
			setAvailabilityStartDate(undefined);
			setPhoneValue("");
			typedDetails.current = {};
			setOtpCode("");
			setOtpVerifiedPhone(null);
			otp.reset();
		}
		onOpenChange(nextOpen);
	};

	if (!hasOfferings) {
		return (
			<ResponsiveFormOverlay
				description={`${clinicName} has not configured an Offering for online booking yet.`}
				onOpenChange={handleOpenChange}
				open={open}
				title="Online booking is being set up"
			>
				<div className="space-y-5 px-1 pb-2 text-sm leading-6 text-muted-foreground">
					<p>Please contact the practice to ask about appointments.</p>
					<div className="flex flex-wrap gap-3">
						{supportPhone ? <a href={`tel:${supportPhone}`} className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground no-underline transition hover:opacity-90">Call {supportPhone}</a> : null}
						{supportEmail ? <a href={`mailto:${supportEmail}`} className="inline-flex min-h-11 items-center justify-center rounded-full border border-border px-5 py-2 font-semibold text-foreground no-underline transition hover:bg-muted">Email the practice</a> : null}
					</div>
					<button type="button" onClick={() => handleOpenChange(false)} className="min-h-11 font-semibold text-primary underline underline-offset-4">Close</button>
				</div>
			</ResponsiveFormOverlay>
		);
	}

	const paymentState = resolvePublicBookingPaymentState(bookingResult);

	const pay = async () => {
		if (paymentState.kind !== "enabled" || !paymentState.capability || !bookingResult?.appointment?.id) return;
		const appointmentId = bookingResult.appointment.id;
		const capability = paymentState.capability;
		setIsPaymentPending(true);
		setPaymentMessage(null);
		try {
			const order = await createPaymentOrder({ data: { appointmentId, capability } });
			const Razorpay = await loadRazorpayCheckout();
			const checkout = new Razorpay({
				key: order.publicKey,
				order_id: order.orderId,
				amount: order.amount,
				currency: order.currency,
				handler: async (response) => {
					try {
						const verification = await verifyPayment({
							data: {
								appointmentId,
								capability,
								orderId: response.razorpay_order_id,
								paymentId: response.razorpay_payment_id,
								signature: response.razorpay_signature,
							},
						});
						setReceiptCapability(verification.receiptCapability);
						setReceiptPaymentId(verification.paymentId);
						setPaymentMessage("Payment confirmed. Thank you.");
					} catch (paymentError) {
						setPaymentMessage(paymentError instanceof Error ? paymentError.message : "Unable to verify the payment.");
					} finally {
						setIsPaymentPending(false);
					}
				},
				modal: { ondismiss: () => setIsPaymentPending(false) },
			});
			checkout.open();
		} catch (paymentError) {
			setIsPaymentPending(false);
			setPaymentMessage(paymentError instanceof Error ? paymentError.message : "Unable to start online payment.");
		}
	};

	const submit = async (data: Record<string, unknown>) => {
		if (!data.appointmentDate || !data.startTime) return;
		if (otpRequired && !isPhoneVerified) return;
		const idempotencyKey = submissionKey.current ?? crypto.randomUUID();
		submissionKey.current = idempotencyKey;
		const service = activeServices.find((item) => item.id === data.serviceId);
		const lines = [
			`Hello ${practitionerName}, I'd like to request an appointment.`,
			`Name: ${String(data.name ?? "")}`,
			`Phone: ${String(data.phone ?? "")}`,
			service ? `Service: ${service.name} (${service.durationMinutes} min, ${formatPrice(service.price, service.currency, service.isPriceSharedByProvider)})` : null,
			`Date: ${String(data.appointmentDate ?? "")} at ${String(data.startTime ?? "")}`,
			data.notes ? `Notes: ${String(data.notes)}` : null,
		].filter((line): line is string => Boolean(line));
		const result = await onSubmit({
			providerUsername,
			name: String(data.name ?? ""),
			phone: String(data.phone ?? ""),
			email: data.email ? String(data.email) : "",
			appointmentDate: String(data.appointmentDate),
			startTime: String(data.startTime ?? ""),
			offeringId: data.serviceId ? String(data.serviceId) : "",
			locationId: data.locationId ? String(data.locationId) : "",
			notes: String(data.notes ?? ""),
			idempotencyKey,
			phoneVerificationToken: otpRequired ? otp.verifiedAccessToken ?? "" : "",
		});
		if (!result) {
			void refetch();
			return;
		}
		setBookingResult(result);
		if (result.deliveryStatus === "failed") {
			setResultMessage(`Your appointment was saved${result.appointment?.id ? ` (reference ${result.appointment.id})` : ""}, but the optional message handoff could not be completed. Please use the provider's contact details below.`);
			return;
		}
		if ((result.mode === "wa_redirect" || result.mode === "both") && result.whatsappNumber) {
			if (result.appointment?.id) lines.splice(1, 0, `Appointment reference: ${result.appointment.id}`);
			const whatsappRedirectUrl = `https://wa.me/${result.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(lines.join("\n"))}`;
			if (result.mode === "wa_redirect") {
				setWhatsappHandoffComplete(true);
				setResultMessage("Your request was sent to WhatsApp. The practice can now follow up with you there.");
				window.sessionStorage.setItem(whatsappHandoffStorageKey, JSON.stringify({ createdAt: Date.now() }));
				window.location.assign(whatsappRedirectUrl);
				return;
			}
			setWhatsappUrl(whatsappRedirectUrl);
		}
		setResultMessage(result.mode === "wa_redirect"
			? "Your request is ready. Continue to WhatsApp to send it to the practice."
			: `${result.replayed ? "Your original appointment was recovered" : "Your appointment was saved"}${result.appointment?.id ? ` (reference ${result.appointment.id})` : ""}.`);
	};

	return (
			<ResponsiveFormOverlay
			description={bookingResult ? bookingResult.mode === "wa_redirect" ? `Continue to WhatsApp to send your request to ${clinicName}.` : "Your appointment request has been received." : deliveryMode === "wa_redirect" ? `Your request will open a message to ${clinicName} on WhatsApp.` : `Your appointment request will be recorded for ${clinicName}${deliveryMode === "both" ? " and then opened in WhatsApp" : ""}.`}
			onOpenChange={handleOpenChange}
			open={open}
			title={bookingResult?.mode === "wa_redirect" ? "Continue to WhatsApp" : bookingResult ? "Appointment request received" : "Request an appointment"}
		>
			{bookingResult ? <div className="space-y-5 px-1 pb-2">
				<div className={`rounded-2xl border p-4 ${bookingResult.mode === "wa_redirect" || bookingResult.deliveryStatus === "failed" ? "border-amber-200 bg-amber-50 text-amber-950" : "border-emerald-200 bg-emerald-50 text-emerald-950"}`}>
					<p className="text-base font-semibold">{bookingResult.mode === "wa_redirect" ? whatsappHandoffComplete ? "Your request was sent to WhatsApp." : "Your request is ready to send." : bookingResult.deliveryStatus === "failed" ? "Your appointment was saved." : "Your appointment is booked."}</p>
					<p className="mt-1 text-sm">{resultMessage ?? "The practice has received your appointment request."}</p>
					{bookingResult.appointment?.id ? <p className="mt-3 text-sm font-medium">Reference: {bookingResult.appointment.id}</p> : null}
				</div>
				{whatsappUrl ? <a href={whatsappUrl} target="_blank" rel="noreferrer" className="flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-3 text-center text-sm font-semibold text-primary-foreground transition hover:opacity-90">Continue to WhatsApp</a> : null}
				{bookingResult.deliveryStatus === "failed" ? <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
					<p className="font-semibold">Contact the practice directly</p>
					<div className="mt-2 flex flex-wrap gap-4">
						{supportPhone ? <a href={`tel:${supportPhone}`} className="font-semibold underline underline-offset-4">Call {supportPhone}</a> : null}
						{supportEmail ? <a href={`mailto:${supportEmail}`} className="font-semibold underline underline-offset-4">Email the practice</a> : null}
					</div>
				</div> : null}
				{bookingResult.appointment ? <div className="rounded-lg border border-border bg-muted/30 p-3 text-sm">
					<p className="font-semibold text-foreground">Appointment details</p>
					<p className="mt-1 text-muted-foreground">{new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short", timeZone: providerTimezone }).format(bookingResult.appointment.startAt)}</p>
				</div> : null}
				<section className="rounded-lg border border-border bg-muted/30 p-3" aria-labelledby="public-booking-payment-heading">
					<p id="public-booking-payment-heading" className="text-sm font-semibold text-foreground">Payment</p>
					<p className="mt-1 text-sm text-muted-foreground">{paymentState.message}</p>
					{paymentMessage ? <p className="mt-2 text-amber-800">{paymentMessage}</p> : null}
					{receiptCapability && receiptPaymentId ? <a className="mt-2 inline-block text-sm font-semibold text-primary underline underline-offset-4" href={`/api/payments/receipts/${encodeURIComponent(receiptPaymentId)}?capability=${encodeURIComponent(receiptCapability)}`} target="_blank" rel="noreferrer">Open payment receipt</a> : null}
					<button type="button" onClick={() => void pay()} disabled={paymentState.kind !== "enabled" || isPaymentPending} className="mt-3 min-h-11 rounded-full border border-border px-5 py-2 text-sm font-semibold text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60" aria-disabled={paymentState.kind !== "enabled" || isPaymentPending}>{isPaymentPending ? "Opening checkout..." : "Pay now"}</button>
				</section>
				<button type="button" onClick={() => handleOpenChange(false)} className="min-h-11 w-full rounded-full border border-border px-6 py-3 text-sm font-semibold transition hover:bg-muted">Close</button>
			</div> : <Form key={formKey} fields={keptFields} errors={formErrors ?? undefined} onSubmit={submit} onValuesChange={(values) => {
				if (values.locationId && values.locationId !== selectedLocationId) {
					setSelectedLocationId(String(values.locationId));
					setSelectedServiceId("");
					setSelectedDate(undefined);
					setAvailabilityStartDate(undefined);
				}
				if (values.serviceId && values.serviceId !== selectedServiceId) {
					setSelectedServiceId(String(values.serviceId));
					setSelectedDate(undefined);
					setAvailabilityStartDate(undefined);
				}
				if (values.appointmentDate) setSelectedDate(String(values.appointmentDate));
				for (const name of ["name", "phone", "email", "notes"] as const) {
					if (typeof values[name] === "string") typedDetails.current[name] = values[name];
				}
				if (typeof values.phone === "string" && values.phone !== phoneValue) setPhoneValue(values.phone);
			}} className="space-y-7 [&_input]:h-12 [&_input]:bg-muted/30 [&_textarea]:min-h-24 [&_textarea]:bg-muted/30 **:data-[slot=select-trigger]:h-12 **:data-[slot=select-trigger]:bg-muted/30">
				{(Render) => (
					<>
						{availabilityLoading ? <p className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">Loading available times...</p> : null}
						{availabilityError ? <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">Unable to load available times right now. Please try again.</p> : null}
						{!availabilityLoading && !availabilityError && !availability?.dates.length ? <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800">There are no available times to book right now.</p> : null}
						{error ? <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
						<Render className="grid gap-x-6 gap-y-6 sm:grid-cols-2" />
						{otpRequired ? <section className="rounded-lg border border-border bg-muted/30 p-3" aria-labelledby="public-booking-otp-heading">
							<p id="public-booking-otp-heading" className="text-sm font-semibold text-foreground">Verify your phone number</p>
							<p className="mt-1 text-sm text-muted-foreground">{clinicName} requires phone verification before booking.</p>
							<div ref={otp.captchaSlotRef} />
							{otp.initStatus === "initializing" || otp.initStatus === "error" ? (
								<Msg91InitStatusMessage otp={otp} className="mt-2" />
							) : isPhoneVerified ? (
								<p className="mt-2 text-sm font-medium text-emerald-700">Phone number verified.</p>
							) : (
								<div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
									{otp.status === "otp_sent" || otp.status === "verifying" ? (
										<>
											<label className="flex-1 text-sm">
												<span className="mb-1 block font-medium text-foreground">Enter OTP</span>
												<input
													type="text"
													inputMode="numeric"
													value={otpCode}
													onChange={(event) => setOtpCode(event.target.value)}
													className="h-12 w-full rounded-md border border-border bg-background px-3"
												/>
											</label>
											<button
												type="button"
												disabled={!otpCode.trim() || otp.status === "verifying"}
												onClick={() => {
													void otp.verifyOtp(otpCode.trim()).then(() => setOtpVerifiedPhone(phoneValue)).catch(() => undefined);
												}}
												className="h-12 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
											>
												{otp.status === "verifying" ? "Verifying..." : "Verify"}
											</button>
											<button
												type="button"
												onClick={() => { void otp.retryOtp().catch(() => undefined); }}
												className="h-12 rounded-full border border-border px-5 text-sm font-semibold text-foreground"
											>
												Resend
											</button>
										</>
									) : (
										<button
											type="button"
											disabled={!isValidPhoneNumber(phoneValue || "") || otp.status === "sending" || otp.initStatus !== "ready"}
											onClick={() => { void otp.sendOtp(normalizePhoneDigits(phoneValue)).catch(() => undefined); }}
											className="h-12 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
										>
											{otp.status === "sending" ? "Sending..." : "Send OTP"}
										</button>
									)}
								</div>
							)}
							{otp.error ? <p className="mt-2 text-sm text-red-700">{otp.error}</p> : null}
						</section> : null}
						{availability?.nextStartDate ? <button type="button" className="text-sm font-medium text-primary underline-offset-4 hover:underline" onClick={() => {
							setAvailabilityStartDate(availability.nextStartDate ?? undefined);
							setSelectedDate(undefined);
						}}>Show later dates</button> : null}
						<div className="flex flex-col gap-3 pt-2 sm:flex-row-reverse"><button type="submit" disabled={isPending || availabilityLoading || Boolean(availabilityError) || !availability?.dates.length || (otpRequired && !isPhoneVerified)} className="flex-1 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90">{isPending ? "Submitting..." : "Submit"}</button><button type="button" onClick={() => handleOpenChange(false)} className="flex-1 rounded-full border border-border px-6 py-3.5 text-sm font-semibold transition hover:bg-muted">Cancel</button></div>
					</>
				)}
			</Form>}
		</ResponsiveFormOverlay>
	);
}
