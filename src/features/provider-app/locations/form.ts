import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";

const optionalUrl = (value: unknown) => {
	const input = String(value ?? "").trim();
	if (!input) return true;
	try {
		const url = new URL(input);
		return ["http:", "https:"].includes(url.protocol) || "Enter a valid web address.";
	} catch {
		return "Enter a valid web address.";
	}
};

export const practiceLocationFields = {
	id: { type: "hidden", defaultValue: "" },
	name: { type: "text", label: "Location name", placeholder: "e.g. Central clinic", required: true, minLength: 2 },
	street: { type: "text", label: "Street address", autoComplete: "street-address", required: true, minLength: 2 },
	city: { type: "text", label: "City", autoComplete: "address-level2", required: true, minLength: 2 },
	state: { type: "text", label: "State", autoComplete: "address-level1", required: true, minLength: 2 },
	postalCode: { type: "text", label: "Postal code", autoComplete: "postal-code" },
	country: { type: "text", label: "Country", autoComplete: "country-name", required: true, minLength: 2, defaultValue: "India" },
	supportPhone: { type: "text", label: "Support phone", variant: "phone", autoComplete: "tel" },
	googleMapLink: { type: "text", label: "Google Maps link", placeholder: "https://maps.google.com/…", validator: optionalUrl },
	enabledOfferingIds: { type: "checkbox-group", label: "Enabled offerings", items: [] },
} satisfies FieldRecord;

export const practiceLocationSchema = defineForm(practiceLocationFields);
export type PracticeLocationFormValues = (typeof practiceLocationSchema)["~standard"]["types"]["output"];
