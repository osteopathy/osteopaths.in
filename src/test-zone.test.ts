import { describe, expect, it } from "vitest";

describe("test time zone", () => {
	it("runs in a zone far from any provider, so a wrong-zone read cannot pass by luck", () => {
		// Pacific/Kiritimati is UTC+14: the furthest east, and a different calendar day from India for half of every day.
		expect(new Date(2026, 9, 12).getTimezoneOffset()).toBe(-14 * 60);
	});
});
