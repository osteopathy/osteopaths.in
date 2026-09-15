import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";
import { fetchCities, fetchCountries, fetchStates } from "#/lib/geo";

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
	country: {
		type: "native-select",
		label: "Country",
		required: true,
		defaultValue: "India",
		items: async () => fetchCountries(),
		linked: () => [
			{ path: "state", value: "" },
			{ path: "city", value: "" },
		],
	},
	state: {
		type: "native-select",
		label: "State",
		required: true,
		dependsOn: ["country"],
		items: async ({ getValue }) => fetchStates(String(getValue("country") ?? "")),
		linked: () => [{ path: "city", value: "" }],
	},
	city: {
		type: "native-select",
		label: "City",
		required: true,
		dependsOn: ["country", "state"],
		items: async ({ getValue }) => fetchCities(
			String(getValue("country") ?? ""),
			String(getValue("state") ?? ""),
		),
	},
	postalCode: { type: "text", label: "Postal code", autoComplete: "postal-code" },
	supportPhone: { type: "text", label: "Support phone", variant: "phone", autoComplete: "tel" },
	googleMapLink: { type: "text", label: "Google Maps link", placeholder: "https://maps.google.com/…", validator: optionalUrl },
	enabledOfferingIds: { type: "checkbox-group", label: "Enabled offerings", items: [] },
} satisfies FieldRecord;

export const practiceLocationSchema = defineForm(practiceLocationFields);
export type PracticeLocationFormValues = (typeof practiceLocationSchema)["~standard"]["types"]["output"];
