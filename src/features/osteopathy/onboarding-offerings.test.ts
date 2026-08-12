import { describe, expect, it } from "vitest";
import { buildOnboardingOfferings } from "./onboarding-offerings";

describe("buildOnboardingOfferings", () => {
	it("adds a bookable zero-priced 60-minute default without changing submitted services", () => {
		expect(buildOnboardingOfferings("provider-1", [{
			name: "Follow-up",
			description: "A continuing treatment session",
			duration: 45,
			price: 1200,
			currency: "INR",
		}])).toEqual([
			{
				serviceProviderId: "provider-1",
				name: "Osteopathy Consultation",
				description: null,
				durationMinutes: 60,
				price: 0,
				isPriceSharedByProvider: true,
				currency: "INR",
				sortOrder: 0,
			},
			{
				serviceProviderId: "provider-1",
				name: "Follow-up",
				description: "A continuing treatment session",
				durationMinutes: 45,
				price: 1200,
				isPriceSharedByProvider: false,
				currency: "INR",
				sortOrder: 1,
			},
		]);
	});
});
