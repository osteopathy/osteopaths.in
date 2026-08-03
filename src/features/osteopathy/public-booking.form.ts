import { defineForm } from "#/components/form/schema";

function isValidPhone(value: unknown) {
	return String(value ?? "").replace(/\D/g, "").length >= 7 || "Please enter a valid phone number.";
}

function isValidEmail(value: unknown) {
	if (!value) return true;
	return /^\S+@\S+\.\S+$/.test(String(value)) || "Please enter a valid email address.";
}

function isValidStartTime(value: unknown) {
	return /^\d{2}:\d{2}$/.test(String(value ?? "")) || "Please enter a valid start time.";
}

const timeItems = Array.from({ length: 34 }, (_, index) => {
	const totalMinutes = 7 * 60 + index * 30;
	const hour = Math.floor(totalMinutes / 60);
	const minute = totalMinutes % 60;
	const time = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
	return { label: time, value: time };
});

const publicBookingSubmissionFields = {
	providerUsername: {
		type: "text",
		label: "Provider username",
		required: true,
	},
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
		label: "Email",
		validator: isValidEmail,
	},
	appointmentDate: {
		type: "text",
		label: "Appointment date",
		required: true,
	},
	startTime: {
		type: "text",
		label: "Start time",
		required: true,
		validator: isValidStartTime,
	},
	offeringId: {
		type: "text",
		label: "Offering",
	},
	notes: {
		type: "textarea",
		label: "Notes",
	},
	idempotencyKey: {
		type: "text",
		label: "Submission key",
		required: true,
	},
} as const;

export const publicBookingSchema = defineForm(publicBookingSubmissionFields);
export type PublicBookingPayload = (typeof publicBookingSchema)["~standard"]["types"]["output"];

export function createPublicBookingFields(
	services: Array<{ id: string; name: string; durationMinutes: number; price: number; currency: string }>,
) {
	return defineForm({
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
			variant: "email",
			label: "Email (optional)",
			validator: isValidEmail,
		},
		appointmentDate: {
			type: "date",
			label: "Appointment date",
			required: true,
		},
		startTime: {
			type: "select",
			label: "Start time",
			required: true,
			items: timeItems,
			defaultValue: "09:00",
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
	});
}
