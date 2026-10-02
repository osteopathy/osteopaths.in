import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";

const appointmentScheduleFields = {
	date: { type: "calendar-date", label: "Date", required: true },
	// The open times are filled in by the editor once the date and Offering are chosen.
	startAt: {
		type: "native-select",
		label: "Starts at",
		required: true,
		validator: (value) => Boolean(value) || "Choose a start time.",
		items: [{ value: "", label: "Choose a date and Offering first" }],
		defaultValue: "",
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
	locationId: {
		type: "native-select",
		label: "Practice location",
		items: [{ value: "none", label: "Select a location" }],
		defaultValue: "none",
	},
	offeringId: {
		type: "native-select",
		label: "Offering",
		required: true,
		validator: (value) => value !== "none" || "Choose an Offering.",
		items: [{ value: "none", label: "Select an Offering" }],
		defaultValue: "none",
	},
	notes: { type: "textarea", label: "Notes", placeholder: "Private appointment notes" },
} satisfies FieldRecord;

export const editAppointmentFields = {
	appointmentId: { type: "hidden", required: true },
	...appointmentScheduleFields,
	locationId: createAppointmentFields.locationId,
	offeringId: createAppointmentFields.offeringId,
} satisfies FieldRecord;

export const createAppointmentSchema = defineForm(createAppointmentFields);
export const editAppointmentSchema = defineForm(editAppointmentFields);
export type CreateAppointmentFormValues = (typeof createAppointmentSchema)["~standard"]["types"]["output"];
export type EditAppointmentFormValues = (typeof editAppointmentSchema)["~standard"]["types"]["output"];
