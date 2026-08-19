import { describe, expect, it } from "vitest";
import { normalizeOfferingInput, planOfferingDeletion } from "./offerings/server";
import { requiresPublicBookingPauseConfirmation } from "./offerings/lifecycle";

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
		isPriceSharedByProvider: false,
		paymentTiming: null,
			currency: "INR",
			sortOrder: 2,
		});

	});

	describe("public booking lifecycle", () => {
		it("requires confirmation only before deleting the last Offering", () => {
			expect(requiresPublicBookingPauseConfirmation(2)).toBe(false);
			expect(requiresPublicBookingPauseConfirmation(1)).toBe(true);
			expect(requiresPublicBookingPauseConfirmation(0)).toBe(false);
		});
	});

	describe("planOfferingDeletion", () => {
		it("allows deletion once all appointments are terminal", () => {
			expect(planOfferingDeletion([], "Initial Consultation")).toEqual({ canDelete: true });
		});

		it("preserves active appointment references by blocking deletion and disabling future bookings", () => {
			expect(planOfferingDeletion(["appointment-1", "appointment-2"], "Initial Consultation")).toEqual({
				canDelete: false,
				message: 'Offering "Initial Consultation" could not be deleted because 2 active appointments still reference it. It has been disabled for future bookings.',
				alert: {
					message: 'Offering "Initial Consultation" was disabled for future bookings because 2 active appointments still reference it.',
					appointmentIds: ["appointment-1", "appointment-2"],
				},
			});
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
