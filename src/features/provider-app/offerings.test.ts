import { describe, expect, it } from "vitest";
import { normalizeOfferingInput } from "./offerings/server";

describe("normalizeOfferingInput", () => {
	it("trims and normalizes offering values", () => {
		expect(
			normalizeOfferingInput({
				name: "  Initial Consultation ",
				description: "  45-minute first visit  ",
				durationMinutes: "45",
				price: "3000",
				currency: " inr ",
				sortOrder: "2",
			}),
		).toEqual({
			name: "Initial Consultation",
			description: "45-minute first visit",
			durationMinutes: 45,
			price: 3000,
			currency: "INR",
			sortOrder: 2,
		});
	});

	it("rejects a blank offering name", () => {
		expect(() => normalizeOfferingInput({
			name: "   ",
			description: "",
				durationMinutes: "45",
				price: "3000",
				currency: "INR",
				sortOrder: "0",
		})).toThrow("Offering name is required.");
	});
});
