import { describe, expect, it } from "vitest";
import { formatDateTimeInZone } from "./format-in-zone";

// 2026-10-12 03:30 UTC is 09:00 in India and 20:30 the evening before in Los Angeles.
const instant = new Date("2026-10-12T03:30:00.000Z");

describe("formatDateTimeInZone", () => {
	it("shows the provider's clock, whatever zone the browser is in", () => {
		const fromLosAngeles = formatDateTimeInZone(instant, "Asia/Kolkata", "America/Los_Angeles");
		const fromIndia = formatDateTimeInZone(instant, "Asia/Kolkata", "Asia/Kolkata");
		expect(fromLosAngeles).toContain("12");
		expect(fromLosAngeles).toMatch(/9:00/);
		expect(fromIndia).toMatch(/9:00/);
	});

	it("names the zone only when the browser is in a different one", () => {
		expect(formatDateTimeInZone(instant, "Asia/Kolkata", "Asia/Kolkata")).not.toMatch(/GMT|IST|UTC/);
		expect(formatDateTimeInZone(instant, "Asia/Kolkata", "America/Los_Angeles")).toMatch(/GMT\+5:30|IST/);
	});

	it("falls back to the browser's zone before the provider's zone is known", () => {
		expect(formatDateTimeInZone(instant, undefined, "America/Los_Angeles")).toMatch(/8:30/);
	});
});
