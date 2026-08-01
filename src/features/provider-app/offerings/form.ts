import type { FieldRecord } from "#/components/form/config";
import type { OfferingRecord } from "./server";

export function createOfferingFields(offering?: OfferingRecord | null): FieldRecord {
	return {
		name: {
			type: "text",
			label: "Offering name",
			placeholder: "e.g. Initial consultation",
			required: true,
			defaultValue: offering?.name ?? "",
		},
		description: {
			type: "textarea",
			label: "Description",
			placeholder: "Describe what is included",
			defaultValue: offering?.description ?? "",
		},
		durationMinutes: {
			type: "number",
			label: "Duration (minutes)",
			required: true,
			defaultValue: offering?.durationMinutes ?? 45,
		},
		price: {
			type: "number",
			label: "Price",
			required: true,
			defaultValue: offering?.price ?? 3000,
		},
		currency: {
			type: "select",
			label: "Currency",
			defaultValue: offering?.currency ?? "INR",
			items: ["INR", "USD", "EUR", "GBP", "AUD"].map((currency) => ({
				label: currency,
				value: currency,
			})),
		},
		sortOrder: {
			type: "number",
			label: "Sort order",
			defaultValue: offering?.sortOrder ?? 0,
		},
	};
}