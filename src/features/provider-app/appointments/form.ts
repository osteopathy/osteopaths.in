import type { FieldRecord } from "#/components/form/config";
import type { OfferingRecord } from "../offerings/server";

const startTimeItems = Array.from({ length: 16 }).flatMap((_, index) => ([`${index + 7}:00`, `${index + 7}:30`])).map((time) => ({ label: time, value: time }));
const endTimeItems = Array.from({ length: 16 }).flatMap((_, index) => ([`${index + 7}:00`, `${index + 7}:30`])).map((time) => ({ label: time, value: time }));

export function createAppointmentFields(offerings: OfferingRecord[], mode: "create" | "edit" = "create", initialValues?: {
	date?: Date;
	startTime?: string;
	endTime?: string;
}): FieldRecord {
	return {
		...(mode === "create" ? {
			name: { type: "text", label: "Patient name", required: true, placeholder: "e.g. Asha Rao" },
			email: { type: "text", label: "Email", placeholder: "you@example.com" },
		} : {}),
		date: { type: "date", label: "Date", required: true, defaultValue: initialValues?.date },
		startTime: { type: "select", label: "Starts at", required: true, items: startTimeItems, defaultValue: initialValues?.startTime ?? "09:00" },
		endTime: { type: "select", label: "Ends at", required: true, items: endTimeItems, defaultValue: initialValues?.endTime ?? "09:30" },
		...(mode === "create" ? {
			offeringId: {
				type: "select",
				label: "Offering",
				items: [{ value: "none", label: "No offering" }, ...offerings.map((offering) => ({ value: offering.id, label: offering.name }))],
				defaultValue: "none",
			},
			notes: { type: "textarea", label: "Notes", placeholder: "Private appointment notes" },
		} : {}),
	};
}
