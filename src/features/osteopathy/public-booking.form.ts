import { defineForm } from "#/components/form/schema";

function isValidPhone(value: unknown) {
	return String(value ?? "").replace(/\D/g, "").length >= 7 || "Please enter a valid phone number.";
}

function isValidEmail(value: unknown) {
	if (!value) return true;
	return /^\S+@\S+\.\S+$/.test(String(value)) || "Please enter a valid email address.";
}

function todayInTimezone(timezone = "UTC") {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: timezone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).formatToParts(new Date());
	const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
	return `${values.year}-${values.month}-${values.day}`;
}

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
		type: "time",
		label: "Start time",
		required: true,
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
	availability: { timezone?: string; dates: Array<{ value: string; label: string; times: string[] }> } = { dates: [] },
	selectedDate?: string,
) {
	const today = todayInTimezone(availability.timezone);
	const dates = availability.dates.filter((date) => date.value >= today);
	const currentDate = dates.find((date) => date.value === selectedDate) ?? dates[0];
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
			type: "select",
			label: "Appointment date",
			required: true,
			items: dates.map((date) => ({ value: date.value, label: date.label })),
			defaultValue: currentDate?.value,
		},
		startTime: {
			type: "select",
			label: "Start time",
			required: true,
			items: (currentDate?.times ?? []).map((time) => ({ value: time, label: time })),
			defaultValue: currentDate?.times[0],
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
