import { describe, expect, it } from "vitest";
import { practiceLocationFields, practiceLocationSchema } from "./form";

async function validate(input: Record<string, unknown>) {
	return practiceLocationSchema["~standard"].validate(input);
}

describe("practiceLocationSchema", () => {
	it("reports accessible field paths for required address values", async () => {
		const result = await validate({});
		expect("issues" in result && result.issues?.map((issue) => issue.path)).toEqual(
			expect.arrayContaining([["name"], ["street"], ["city"], ["state"], ["country"]]),
		);
	});

	it("accepts optional contact fields and has no Google Maps link field", async () => {
		const valid = await validate({
			id: "",
			name: "Central clinic",
			street: "1 Main Street",
			city: "Pune",
			state: "Maharashtra",
			postalCode: "",
			country: "India",
			supportPhone: "",
			enabledOfferingIds: [],
		});
		expect("value" in valid).toBe(true);

		expect(practiceLocationFields).not.toHaveProperty("googleMapLink");
	});

	it("defines an explicit, multi-select Offering availability control", () => {
		expect(practiceLocationFields.enabledOfferingIds).toMatchObject({
			type: "checkbox-group",
			label: "Enabled offerings",
		});
	});

	it("uses dependent geo selects for country, state, and city", () => {
		expect(practiceLocationFields.country).toMatchObject({
			type: "native-select",
			defaultValue: "India",
		});
		expect(practiceLocationFields.state).toMatchObject({
			type: "native-select",
			dependsOn: ["country"],
		});
		expect(practiceLocationFields.city).toMatchObject({
			type: "native-select",
			dependsOn: ["country", "state"],
		});
	});
});
