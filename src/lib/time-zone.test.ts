import { describe, expect, it } from "vitest";
import { DEFAULT_TIME_ZONE, normalizeTimeZone, timeZoneOptions } from "./time-zone";

describe("normalizeTimeZone", () => {
	it("reads Asia/Kolkata as the spelling browsers list", () => {
		expect(normalizeTimeZone("Asia/Kolkata")).toBe("Asia/Calcutta");
	});

	it("keeps other zones and falls back to the default when empty", () => {
		expect(normalizeTimeZone("America/New_York")).toBe("America/New_York");
		expect(normalizeTimeZone("")).toBe(DEFAULT_TIME_ZONE);
		expect(normalizeTimeZone(undefined)).toBe(DEFAULT_TIME_ZONE);
	});
});

describe("timeZoneOptions", () => {
	it("keeps the zones the runtime lists", () => {
		expect(timeZoneOptions(undefined, () => ["Asia/Calcutta", "UTC"]).map((option) => option.value)).toEqual(["Asia/Calcutta", "UTC"]);
	});

	it("adds the default when the runtime names India differently", () => {
		const values = timeZoneOptions(undefined, () => ["Asia/Kolkata", "UTC"]).map((option) => option.value);
		expect(values[0]).toBe(DEFAULT_TIME_ZONE);
		expect(values).toContain("Asia/Kolkata");
	});

	it("includes the zone already chosen even when the runtime does not list it", () => {
		const values = timeZoneOptions("Europe/Kyiv", () => ["UTC"]).map((option) => option.value);
		expect(values).toEqual([DEFAULT_TIME_ZONE, "Europe/Kyiv", "UTC"]);
	});

	it("still offers the default when the runtime cannot list zones", () => {
		expect(timeZoneOptions(undefined, () => { throw new Error("unsupported"); }).map((option) => option.value)).toEqual([DEFAULT_TIME_ZONE, "UTC"]);
	});
});
