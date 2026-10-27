import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";

const currencyItems = ["INR", "USD", "EUR", "GBP", "AUD"].map((currency) => ({ label: currency, value: currency }));

export const createOfferingFields = {
	name: { type: "text", label: "Offering name", placeholder: "e.g. Initial consultation", required: true },
	description: { type: "textarea", label: "Description", placeholder: "Describe what is included" },
	durationMinutes: { type: "duration", label: "Duration (minutes)", required: true, defaultValue: 45, min: 15, max: 60, interval: 15 },
	price: { type: "number", label: "Price", required: true, defaultValue: 3000 },
	isPriceSharedByProvider: { type: "checkbox", label: "Show “Price shared by provider” publicly", description: "Keep this offering bookable while you discuss its price directly with clients.", defaultValue: false },
	currency: { type: "native-select", label: "Currency", defaultValue: "INR", items: currencyItems },
	paymentTiming: {
		type: "native-select",
		label: "Payment timing",
		description: "Use the provider default or ask for payment after the session.",
		items: [
			{ value: "before_session", label: "Provider default" },
			{ value: "after_session", label: "After the session" },
		],
	},
	sortOrder: { type: "number", label: "Sort order", defaultValue: 0 },
} satisfies FieldRecord;

export const editOfferingFields = {
	id: { type: "hidden", required: true },
	...createOfferingFields,
} satisfies FieldRecord;

export const createOfferingSchema = defineForm(createOfferingFields);
export const editOfferingSchema = defineForm(editOfferingFields);
export type CreateOfferingFormValues = (typeof createOfferingSchema)["~standard"]["types"]["output"];
export type EditOfferingFormValues = (typeof editOfferingSchema)["~standard"]["types"]["output"];
