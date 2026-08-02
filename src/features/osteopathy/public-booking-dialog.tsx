import { useMemo } from "react";
import Form from "#/components/form";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import { createPublicBookingFields } from "./public-booking.form";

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
	contactPhone: string;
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
	contactPhone,
}: PublicBookingDialogProps) {
	const fields = useMemo(() => createPublicBookingFields(services), [services]);

	const submit = (data: Record<string, unknown>) => {
		const service = services.find((item) => item.id === data.serviceId);
		const lines = [
			`Hello ${practitionerName}, I'd like to request an appointment.`,
			`Name: ${String(data.name ?? "")}`,
			`Phone: ${String(data.phone ?? "")}`,
			data.email ? `Email: ${String(data.email)}` : null,
			service ? `Service: ${service.name} (${service.durationMinutes} min, ${formatPrice(service.price, service.currency)})` : null,
			data.preferredTime ? `Preferred time: ${String(data.preferredTime)}` : null,
			data.notes ? `Notes: ${String(data.notes)}` : null,
		].filter(Boolean).join("\n");

		window.location.href = `https://wa.me/${contactPhone.replace(/\D/g, "")}?text=${encodeURIComponent(lines)}`;
	};

	return (
		<ResponsiveFormOverlay
			description={`Your request will open a message to ${clinicName}. The clinic will confirm the appointment directly.`}
			onOpenChange={onOpenChange}
			open={open}
			title="Request an appointment"
		>
			<Form fields={fields} onSubmit={submit} className="space-y-7 [&_input]:h-12 [&_input]:bg-muted/30 [&_textarea]:min-h-24 [&_textarea]:bg-muted/30 **:data-[slot=select-trigger]:h-12 **:data-[slot=select-trigger]:bg-muted/30">
				{(Render) => (
					<>
						<Render className="grid gap-x-6 gap-y-6 sm:grid-cols-2" />
						<div className="flex flex-col gap-3 pt-2 sm:flex-row-reverse"><button type="submit" className="flex-1 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90">Submit</button><button type="button" onClick={() => onOpenChange(false)} className="flex-1 rounded-full border border-border px-6 py-3.5 text-sm font-semibold transition hover:bg-muted">Cancel</button></div>
					</>
				)}
			</Form>
		</ResponsiveFormOverlay>
	);
}
