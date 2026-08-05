import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";

export const appointmentTimeItems = Array.from({ length: 16 })
	.flatMap((_, index) => {
		const hour = String(index + 7).padStart(2, "0");
		return [`${hour}:00`, `${hour}:30`];
	})
	.map((time) => ({ label: time, value: time }));

export const appointmentFields = {
	mode: { type: "hidden", defaultValue: "create" },
	name: { type: "text", label: "Patient name", required: true, placeholder: "e.g. Asha Rao", showIf: ["mode", "eq", "create"] },
	email: { type: "text", label: "Email", placeholder: "you@example.com", showIf: ["mode", "eq", "create"] },
	date: { type: "date", label: "Date", required: true },
	time: {
		startAt: { type: "select", label: "Starts at", required: true, items: appointmentTimeItems, defaultValue: "09:00" },
		endAt: { type: "select", label: "Ends at", required: true, items: appointmentTimeItems, defaultValue: "09:30" },
	},
	offeringId: {
		type: "select",
		label: "Offering",
		items: [{ value: "none", label: "No offering" }],
		defaultValue: "none",
		showIf: ["mode", "eq", "create"],
	},
	notes: { type: "textarea", label: "Notes", placeholder: "Private appointment notes", showIf: ["mode", "eq", "create"] },
} satisfies FieldRecord;

export const appointmentSchema = defineForm(appointmentFields);
export type AppointmentFormValues = (typeof appointmentSchema)["~standard"]["types"]["output"];
