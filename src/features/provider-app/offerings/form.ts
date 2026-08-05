import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";

const currencyItems = ["INR", "USD", "EUR", "GBP", "AUD"].map((currency) => ({ label: currency, value: currency }));

export const createOfferingFields = {
	name: { type: "text", label: "Offering name", placeholder: "e.g. Initial consultation", required: true },
	description: { type: "textarea", label: "Description", placeholder: "Describe what is included" },
	durationMinutes: { type: "duration", label: "Duration (minutes)", required: true, defaultValue: 45 },
	price: { type: "number", label: "Price", required: true, defaultValue: 3000 },
	currency: { type: "select", label: "Currency", defaultValue: "INR", items: currencyItems },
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
