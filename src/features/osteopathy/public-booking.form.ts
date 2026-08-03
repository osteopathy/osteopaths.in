import type { FieldRecord } from "#/components/form/config";

function isValidEmail(value: unknown) {
	if (!value) return true;
	return /^\S+@\S+\.\S+$/.test(String(value)) || "Please enter a valid email address.";
}

function isValidPhone(value: unknown) {
	return String(value ?? "").replace(/\D/g, "").length >= 7 || "Please enter a valid phone number.";
}

export function createPublicBookingFields(
	services: Array<{ id: string; name: string; durationMinutes: number; price: number; currency: string }>,
): FieldRecord {
	return {
		name: {
			type: "text",
			label: "Your name",
			required: true,
		},
		phone: {
			type: "text",
			label: "Phone",
			required: true,
			validator: isValidPhone,
		},
		email: {
			type: "text",
			label: "Email (optional)",
			validator: isValidEmail,
		},
		appointmentDate: {
			type: "date",
			label: "Appointment date",
			required: true,
		},
		startTime: {
			type: "text",
			label: "Start time",
			required: true,
			placeholder: "09:00",
		},
		...(services.length
			? {
				serviceId: {
					type: "select" as const,
					label: "Service",
					items: services.map((service) => ({
						value: service.id,
						label: `${service.name} - ${service.durationMinutes} min - ${new Intl.NumberFormat(undefined, {
							style: "currency",
							currency: service.currency,
						}).format(service.price)}`,
					})),
					defaultValue: services[0]?.id,
				},
			}
			: {}),
		notes: {
			type: "textarea",
			label: "Anything we should know? (optional)",
		},
	};
}
