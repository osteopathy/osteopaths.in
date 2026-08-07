import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import Form from "#/components/form";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { createPublicBookingFn, getPublicBookingAvailabilityFn } from "./public-booking.functions";
import { createPublicBookingFields } from "./public-booking.form";
import type { ProviderBookingDeliveryMode } from "./types";

type BookingService = {
	id: string;
	name: string;
	durationMinutes: number;
	price: number;
	currency: string;
};

type PublicBookingDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	services: BookingService[];
	practitionerName: string;
	clinicName: string;
	providerUsername: string;
	deliveryMode: ProviderBookingDeliveryMode;
};

function formatPrice(price: number, currency: string) {
	return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(price);
}

export function PublicBookingDialog({
	open,
	onOpenChange,
	services,
	practitionerName,
	clinicName,
	providerUsername,
	deliveryMode,
}: PublicBookingDialogProps) {
	const { onSubmit, error, formErrors, isPending } = useFormServerMutation(createPublicBookingFn);
	const getAvailability = useServerFn(getPublicBookingAvailabilityFn);
	const submissionKey = useRef<string | null>(null);
	const [resultMessage, setResultMessage] = useState<string | null>(null);
	const [selectedServiceId, setSelectedServiceId] = useState(services[0]?.id ?? "");
	const [selectedLocationId, setSelectedLocationId] = useState<string | undefined>();
	const [bookableLocations, setBookableLocations] = useState<Array<{ id: string; name: string; address: string }>>([]);
	const [selectedDate, setSelectedDate] = useState<string | undefined>();
	const [availabilityStartDate, setAvailabilityStartDate] = useState<string | undefined>();
	const { data: availability, error: availabilityError, isLoading: availabilityLoading, refetch } = useQuery({
		queryKey: ["public-booking-availability", providerUsername, selectedLocationId, selectedServiceId, availabilityStartDate],
		queryFn: () => getAvailability({ data: {
			providerUsername,
			locationId: selectedLocationId,
			offeringId: selectedServiceId || undefined,
			startDate: availabilityStartDate,
		} }),
		enabled: open,
		staleTime: 30_000,
	});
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
	const availableDate = availability?.dates.find((date) => date.value === selectedDate) ?? availability?.dates[0];
	const fields = useMemo(
		() => createPublicBookingFields(
			activeServices,
			availability ?? { dates: [] },
			availableDate?.value,
			bookableLocations,
			selectedLocationId,
			availability?.locationMode === "multiple",
		),
		[activeServices, availability, availableDate?.value, bookableLocations, selectedLocationId],
	);
	const handleOpenChange = (nextOpen: boolean) => {
		if (!nextOpen) {
			submissionKey.current = null;
			setResultMessage(null);
			setSelectedLocationId(undefined);
			setBookableLocations([]);
			setSelectedServiceId(services[0]?.id ?? "");
			setSelectedDate(undefined);
			setAvailabilityStartDate(undefined);
		}
		onOpenChange(nextOpen);
	};

	const submit = async (data: Record<string, unknown>) => {
		if (!data.appointmentDate || !data.startTime) return;
		const idempotencyKey = submissionKey.current ?? crypto.randomUUID();
		submissionKey.current = idempotencyKey;
		const service = activeServices.find((item) => item.id === data.serviceId);
		const lines = [
			`Hello ${practitionerName}, I'd like to request an appointment.`,
			`Name: ${String(data.name ?? "")}`,
			`Phone: ${String(data.phone ?? "")}`,
			service ? `Service: ${service.name} (${service.durationMinutes} min, ${formatPrice(service.price, service.currency)})` : null,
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
		});
		if (!result) {
			void refetch();
			return;
		}
		if (result.deliveryStatus === "failed") {
			setResultMessage(`Your appointment was saved${result.appointment?.id ? ` (reference ${result.appointment.id})` : ""}, but the optional message handoff could not be completed. Please use the provider's contact details below.`);
			return;
		}
		if ((result.mode === "wa_redirect" || result.mode === "both") && result.whatsappNumber) {
			if (result.appointment?.id) lines.splice(1, 0, `Appointment reference: ${result.appointment.id}`);
			window.location.href = `https://wa.me/${result.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(lines.join("\n"))}`;
			return;
		}
		setResultMessage(`${result.replayed ? "Your original appointment was recovered" : "Your appointment was saved"}${result.appointment?.id ? ` (reference ${result.appointment.id})` : ""}.`);
	};

	return (
		<ResponsiveFormOverlay
			description={deliveryMode === "wa_redirect" ? `Your request will open a message to ${clinicName} on WhatsApp.` : `Your appointment request will be recorded for ${clinicName}${deliveryMode === "both" ? " and then opened in WhatsApp" : ""}.`}
			onOpenChange={handleOpenChange}
			open={open}
			title="Request an appointment"
		>
			<Form key={`${selectedLocationId ?? ""}:${selectedService?.id ?? ""}:${availableDate?.value ?? ""}:${availability ? "ready" : "loading"}`} fields={fields.fields} errors={formErrors ?? undefined} onSubmit={submit} onValuesChange={(values) => {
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
			}} className="space-y-7 [&_input]:h-12 [&_input]:bg-muted/30 [&_textarea]:min-h-24 [&_textarea]:bg-muted/30 **:data-[slot=select-trigger]:h-12 **:data-[slot=select-trigger]:bg-muted/30">
				{(Render) => (
					<>
						{availabilityLoading ? <p className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">Loading available times...</p> : null}
						{availabilityError ? <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">Unable to load available times right now. Please try again.</p> : null}
						{!availabilityLoading && !availabilityError && !availability?.dates.length ? <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800">There are no available times to book right now.</p> : null}
						{error ? <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
						{resultMessage ? <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800">{resultMessage}</p> : null}
						<Render className="grid gap-x-6 gap-y-6 sm:grid-cols-2" />
						{availability?.nextStartDate ? <button type="button" className="text-sm font-medium text-primary underline-offset-4 hover:underline" onClick={() => {
							setAvailabilityStartDate(availability.nextStartDate ?? undefined);
							setSelectedDate(undefined);
						}}>Show later dates</button> : null}
						<div className="flex flex-col gap-3 pt-2 sm:flex-row-reverse"><button type="submit" disabled={isPending || availabilityLoading || Boolean(availabilityError) || !availability?.dates.length} className="flex-1 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90">{isPending ? "Submitting..." : "Submit"}</button><button type="button" onClick={() => handleOpenChange(false)} className="flex-1 rounded-full border border-border px-6 py-3.5 text-sm font-semibold transition hover:bg-muted">Cancel</button></div>
					</>
				)}
			</Form>
		</ResponsiveFormOverlay>
	);
}
