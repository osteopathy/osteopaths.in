import { describe, expect, it } from "vitest";
import {
	SEEDED_PRACTICE_SETTINGS,
	practiceSettingKey,
	resolveDefaultOffering,
	validateDefaultOffering,
	validatePracticeSettings,
} from "./service-settings";

describe("resolveDefaultOffering", () => {
	it("falls back to '<Service name> Consultation' when the admin has set nothing", () => {
		expect(resolveDefaultOffering({ name: "Physiotherapy", defaultOffering: null })).toEqual({
			name: "Physiotherapy Consultation",
			durationMinutes: 60,
			price: 0,
		});
	});

	it("uses the admin's default offering when set", () => {
		expect(
			resolveDefaultOffering({ name: "Osteopathy", defaultOffering: { name: "First visit", durationMinutes: 45, price: 800 } }),
		).toEqual({ name: "First visit", durationMinutes: 45, price: 800 });
	});
});

describe("validateDefaultOffering", () => {
	it("accepts clearing the default and a complete one", () => {
		expect(validateDefaultOffering(null)).toBeNull();
		expect(validateDefaultOffering({ name: "First visit", durationMinutes: 45, price: 0 })).toBeNull();
	});

	it("rejects a missing name, a silly duration and a negative price", () => {
		expect(validateDefaultOffering({ name: "", durationMinutes: 45, price: 0 })).toMatch(/name/);
		expect(validateDefaultOffering({ name: "Visit", durationMinutes: 1, price: 0 })).toMatch(/Duration/);
		expect(validateDefaultOffering({ name: "Visit", durationMinutes: 45, price: -1 })).toMatch(/Price/);
	});
});

describe("practice setting list", () => {
	it("is seeded with today's seven options and is itself valid", () => {
		expect(SEEDED_PRACTICE_SETTINGS).toHaveLength(7);
		expect(validatePracticeSettings(SEEDED_PRACTICE_SETTINGS)).toBeNull();
	});

	it("rejects an empty list, duplicate keys and bad keys", () => {
		expect(validatePracticeSettings([])).toMatch(/at least one/);
		expect(validatePracticeSettings([{ value: "a", label: "A" }, { value: "a", label: "B" }])).toMatch(/twice/);
		expect(validatePracticeSettings([{ value: "Not Ok", label: "A" }])).toMatch(/lowercase/);
	});

	it("derives a stable key from a typed label", () => {
		expect(practiceSettingKey(" Home visits & mobile ")).toBe("home_visits_mobile");
	});
});
