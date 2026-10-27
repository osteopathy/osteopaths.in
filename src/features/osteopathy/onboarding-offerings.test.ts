import { describe, expect, it } from "vitest";
import { buildOnboardingOfferings, DEFAULT_ONBOARDING_OFFERING } from "./onboarding-offerings";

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

	it("uses the Service's default offering for the first Offering when given one", () => {
		const [first] = buildOnboardingOfferings("provider-1", [], { name: "Physiotherapy Consultation", durationMinutes: 45, price: 500 });
		expect(first).toMatchObject({ name: "Physiotherapy Consultation", durationMinutes: 45, price: 500, sortOrder: 0 });
	});

	it.each(["", "0", 0, "abc"])("gives a submitted service with a %j duration the default length", (duration) => {
		const [, offering] = buildOnboardingOfferings("provider-1", [{ name: "Follow-up", duration, price: 500, currency: "INR" }]);
		expect(offering.durationMinutes).toBe(DEFAULT_ONBOARDING_OFFERING.durationMinutes);
	});
});
