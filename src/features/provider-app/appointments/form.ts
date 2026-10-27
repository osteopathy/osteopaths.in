import type { FieldRecord, FieldType } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";

const locationField = {
	type: "native-select",
	label: "Practice location",
	items: [{ value: "none", label: "Select a location" }],
	defaultValue: "none",
} satisfies FieldType;

const offeringField = {
	type: "native-select",
	label: "Offering",
	required: true,
	validator: (value) => value !== "none" || "Choose an Offering.",
	items: [{ value: "none", label: "Select an Offering" }],
	defaultValue: "none",
} satisfies FieldType;

// Filled from the chosen Offering when it changes (30 minutes when it has none); the provider can pick another length.
const durationField = {
	type: "native-select",
	label: "Duration",
	required: true,
	items: [{ value: "30", label: "30 minutes" }],
	defaultValue: "30",
} satisfies FieldType;

// The bookable days are filled in by the editor once the Offering (and location) are chosen, as on the public booking page.
const dateField = {
	type: "native-select",
	label: "Date",
	required: true,
	validator: (value) => Boolean(value) || "Choose a date.",
	items: [{ value: "", label: "Choose an Offering first" }],
	defaultValue: "",
} satisfies FieldType;

// The open times are filled in by the editor once the date and Offering are chosen.
const startAtField = {
	type: "native-select",
	label: "Starts at",
	required: true,
	validator: (value) => Boolean(value) || "Choose a start time.",
	items: [{ value: "", label: "Choose a date and Offering first" }],
	defaultValue: "",
} satisfies FieldType;

// Fields run in the order a provider decides them: who, where, what, how long, when.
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
	locationId: locationField,
	offeringId: offeringField,
	durationMinutes: durationField,
	date: dateField,
	startAt: startAtField,
	notes: { type: "textarea", label: "Notes", placeholder: "Private appointment notes" },
} satisfies FieldRecord;

export const editAppointmentFields = {
	appointmentId: { type: "hidden", required: true },
	locationId: locationField,
	offeringId: offeringField,
	durationMinutes: durationField,
	date: dateField,
	startAt: startAtField,
} satisfies FieldRecord;

export const createAppointmentSchema = defineForm(createAppointmentFields);
export const editAppointmentSchema = defineForm(editAppointmentFields);
export type CreateAppointmentFormValues = (typeof createAppointmentSchema)["~standard"]["types"]["output"];
export type EditAppointmentFormValues = (typeof editAppointmentSchema)["~standard"]["types"]["output"];
