import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";

export const appointmentTimeItems = Array.from({ length: 16 })
	.flatMap((_, index) => {
		const hour = String(index + 7).padStart(2, "0");
		return [`${hour}:00`, `${hour}:30`];
	})
	.map((time) => ({ label: time, value: time }));

const appointmentScheduleFields = {
	date: { type: "date", label: "Date", required: true },
	time: {
		startAt: { type: "select", label: "Starts at", required: true, items: appointmentTimeItems, defaultValue: "09:00" },
		endAt: { type: "select", label: "Ends at", required: true, items: appointmentTimeItems, defaultValue: "09:30" },
	},
} satisfies FieldRecord;

export const createAppointmentFields = {
	phone: {
		type: "text",
		variant: "phone",
		label: "Patient phone",
		required: true,
		placeholder: "+91 90000 00000",
		defaultCountry: "IN",
		validator: (value) => /^\+\d{7,15}$/.test(String(value ?? "")) || "Enter a valid patient phone number.",
	},
	name: { type: "text", label: "Patient name", required: true, placeholder: "e.g. Asha Rao" },
	email: { type: "text", label: "Email", placeholder: "you@example.com" },
	...appointmentScheduleFields,
	offeringId: {
		type: "select",
		label: "Offering",
		items: [{ value: "none", label: "No offering" }],
		defaultValue: "none",
	},
	notes: { type: "textarea", label: "Notes", placeholder: "Private appointment notes" },
} satisfies FieldRecord;

export const editAppointmentFields = {
	appointmentId: { type: "hidden", required: true },
	...appointmentScheduleFields,
} satisfies FieldRecord;

export const createAppointmentSchema = defineForm(createAppointmentFields);
export const editAppointmentSchema = defineForm(editAppointmentFields);
export type CreateAppointmentFormValues = (typeof createAppointmentSchema)["~standard"]["types"]["output"];
export type EditAppointmentFormValues = (typeof editAppointmentSchema)["~standard"]["types"]["output"];
