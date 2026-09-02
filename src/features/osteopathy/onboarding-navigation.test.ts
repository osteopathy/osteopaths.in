import { describe, expect, it } from "vitest";
import { onboardingFields } from "./onboarding.form";
import { getOnboardingStepIndex } from "./onboarding-navigation";

const steps = [
	{ paths: ["photo", "gp1", "email", "description"] },
	{ paths: ["careerStatus"] },
	{ paths: ["address", "grp0"] },
] as const;

describe("getOnboardingStepIndex", () => {
	it("maps a grouped leaf field to its parent step", () => {
		expect(getOnboardingStepIndex("gp1.fullName", steps, onboardingFields)).toBe(0);
	});

	it("maps rendered leaf names whose group prefix is dropped", () => {
		expect(getOnboardingStepIndex("supportPhone", steps, onboardingFields)).toBe(2);
	});

	it("normalizes array paths", () => {
		expect(getOnboardingStepIndex("careerStatus[0]", steps, onboardingFields)).toBe(1);
	});
});
