import { describe, expect, it } from "vitest";
import { DEFAULT_TIME_ZONE, timeZoneOptions } from "./time-zone";

describe("timeZoneOptions", () => {
	it("keeps the zones the runtime lists", () => {
		expect(timeZoneOptions(() => ["Asia/Calcutta", "UTC"]).map((option) => option.value)).toEqual(["Asia/Calcutta", "UTC"]);
	});

	it("adds the default when the runtime names India differently", () => {
		const values = timeZoneOptions(() => ["Asia/Kolkata", "UTC"]).map((option) => option.value);
		expect(values[0]).toBe(DEFAULT_TIME_ZONE);
		expect(values).toContain("Asia/Kolkata");
	});

	it("still offers the default when the runtime cannot list zones", () => {
		expect(timeZoneOptions(() => { throw new Error("unsupported"); }).map((option) => option.value)).toEqual([DEFAULT_TIME_ZONE, "UTC"]);
	});
});
