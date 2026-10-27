import { describe, expect, it } from "vitest";
import { normalizeOfferingInput } from "./server";

describe("normalizeOfferingInput", () => {
	it("keeps a positive duration", () => {
		expect(normalizeOfferingInput({ name: "Consult", durationMinutes: "45" }).durationMinutes).toBe(45);
	});

	it.each([0, "0", -15, "abc", undefined])("rejects a duration of %s", (durationMinutes) => {
		expect(() => normalizeOfferingInput({ name: "Consult", durationMinutes })).toThrow(/more than 0 minutes/);
	});
});
