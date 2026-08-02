import type { FieldRecord } from "#/components/form/config";
import type { OfferingRecord } from "../offerings/server";

const startTimeItems = Array.from({ length: 16 }).flatMap((_, index) => ([`${index + 7}:00`, `${index + 7}:30`])).map((time) => ({ label: time, value: time }));
const endTimeItems = Array.from({ length: 16 }).flatMap((_, index) => ([`${index + 7}:00`, `${index + 7}:30`])).map((time) => ({ label: time, value: time }));

export function createAppointmentFields(offerings: OfferingRecord[]): FieldRecord {
	return {
		name: { type: "text", label: "Patient name", required: true, placeholder: "e.g. Asha Rao" },
		email: { type: "text", label: "Email", placeholder: "you@example.com" },
		startAt: {
			type: "fieldset",
			label: "Starts at",
			fields: {
				date: { type: "date", label: "Date", required: true },
				time: { type: "select", label: "Time", required: true, items: startTimeItems, defaultValue: "09:00" },
			},
		},
		endAt: {
			type: "fieldset",
			label: "Ends at",
			fields: {
				date: { type: "date", label: "Date", required: true },
				time: { type: "select", label: "Time", required: true, items: endTimeItems, defaultValue: "09:30" },
			},
		},
		offeringId: {
			type: "select",
			label: "Offering",
			items: [{ value: "none", label: "No offering" }, ...offerings.map((offering) => ({ value: offering.id, label: offering.name }))],
			defaultValue: "none",
		},
		notes: { type: "textarea", label: "Notes", placeholder: "Private appointment notes" },
	};
}
