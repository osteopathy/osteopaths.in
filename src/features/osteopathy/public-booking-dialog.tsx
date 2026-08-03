import { useMemo } from "react";
import Form from "#/components/form";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { createPublicBookingFn } from "./public-booking.functions";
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
	const fields = useMemo(() => createPublicBookingFields(services), [services]);
	const { onSubmit, error, formErrors, isPending } = useFormServerMutation(createPublicBookingFn);

	const submit = async (data: Record<string, unknown>) => {
		const service = services.find((item) => item.id === data.serviceId);
		const lines = [
			`Hello ${practitionerName}, I'd like to request an appointment.`,
			`Name: ${String(data.name ?? "")}`,
			`Phone: ${String(data.phone ?? "")}`,
			data.email ? `Email: ${String(data.email)}` : null,
			service ? `Service: ${service.name} (${service.durationMinutes} min, ${formatPrice(service.price, service.currency)})` : null,
			`Date: ${String(data.appointmentDate ?? "")} at ${String(data.startTime ?? "")}`,
			data.notes ? `Notes: ${String(data.notes)}` : null,
		].filter(Boolean).join("\n");
		const result = await onSubmit({
			providerUsername,
			name: String(data.name ?? ""),
			phone: String(data.phone ?? ""),
			email: String(data.email ?? ""),
			appointmentDate: String(data.appointmentDate ?? ""),
			startTime: String(data.startTime ?? ""),
			offeringId: data.serviceId ? String(data.serviceId) : undefined,
			notes: String(data.notes ?? ""),
		});
		if (!result) return;
		if ((result.mode === "wa_redirect" || result.mode === "both") && result.whatsappNumber) {
			window.location.href = `https://wa.me/${result.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(lines)}`;
			return;
		}
		onOpenChange(false);
	};

	return (
		<ResponsiveFormOverlay
			description={deliveryMode === "wa_redirect" ? `Your request will open a message to ${clinicName} on WhatsApp.` : `Your appointment request will be recorded for ${clinicName}${deliveryMode === "both" ? " and then opened in WhatsApp" : ""}.`}
			onOpenChange={onOpenChange}
			open={open}
			title="Request an appointment"
		>
			<Form fields={fields} errors={formErrors ?? undefined} onSubmit={submit} className="space-y-7 [&_input]:h-12 [&_input]:bg-muted/30 [&_textarea]:min-h-24 [&_textarea]:bg-muted/30 **:data-[slot=select-trigger]:h-12 **:data-[slot=select-trigger]:bg-muted/30">
				{(Render) => (
					<>
						{error ? <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
						<Render className="grid gap-x-6 gap-y-6 sm:grid-cols-2" />
						<div className="flex flex-col gap-3 pt-2 sm:flex-row-reverse"><button type="submit" disabled={isPending} className="flex-1 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90">{isPending ? "Submitting..." : "Submit"}</button><button type="button" onClick={() => onOpenChange(false)} className="flex-1 rounded-full border border-border px-6 py-3.5 text-sm font-semibold transition hover:bg-muted">Cancel</button></div>
					</>
				)}
			</Form>
		</ResponsiveFormOverlay>
	);
}
