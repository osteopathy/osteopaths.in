import { describe, expect, it } from "vitest";
import {
	hasFutureAvailabilityForAnyOffering,
	resolveAvailabilityLocationId,
	resolveUnambiguousLocationId,
	resolveLocationScheduleIntervals,
} from "./availability-location";

describe("resolveAvailabilityLocationId", () => {
	it("auto-selects the only bookable location", () => {
		expect(resolveUnambiguousLocationId("multiple", undefined, [{ id: "only-location" }])).toBe("only-location");
		expect(resolveUnambiguousLocationId("multiple", undefined, [{ id: "one" }, { id: "two" }])).toBeUndefined();
		expect(resolveUnambiguousLocationId("multiple", "selected", [{ id: "only-location" }])).toBe("selected");
		expect(resolveUnambiguousLocationId("single", undefined, [{ id: "only-location" }])).toBeUndefined();
	});

	it("uses the active primary Practice location for Single-location availability", () => {
		expect(resolveAvailabilityLocationId("single", "primary-location", undefined)).toBe("primary-location");
		expect(resolveAvailabilityLocationId("single", "primary-location", "submitted-location", "stale-appointment-location")).toBe("primary-location");
		expect(resolveAvailabilityLocationId("single", undefined, undefined, "legacy-location")).toBe("legacy-location");
	});

	it("preserves explicit Practice location selection for Multiple locations", () => {
		expect(resolveAvailabilityLocationId("multiple", "primary-location", "selected-location")).toBe("selected-location");
	});

	it("applies provider-wide closures before location-specific override windows", () => {
		const weekly = [
			{ weekday: "Fri", locationId: "ahmedabad", start: "09:00", end: "17:00" },
		];

		expect(resolveLocationScheduleIntervals(
			"Fri",
			"ahmedabad",
			weekly,
			[{ date: "2026-08-07", locationId: null, start: null, end: null, disabled: true }],
		)).toEqual([]);

		expect(resolveLocationScheduleIntervals(
			"Fri",
			"ahmedabad",
			weekly,
			[
				{ date: "2026-08-07", locationId: "ahmedabad", start: "10:00", end: "13:00", disabled: false },
				{ date: "2026-08-07", locationId: "surat", start: "14:00", end: "18:00", disabled: false },
			],
			"multiple",
		)).toEqual([{ start: "10:00", end: "13:00" }]);
	});

	it("ignores preserved non-primary overrides while Single-location mode is active", () => {
		expect(resolveLocationScheduleIntervals(
			"Fri",
			"ahmedabad",
			[{ weekday: "Fri", locationId: "ahmedabad", start: "09:00", end: "17:00" }],
			[{ date: "2026-08-07", locationId: "surat", start: "14:00", end: "18:00", disabled: false }],
			"single",
		)).toEqual([{ start: "09:00", end: "17:00" }]);
	});

	it("keeps a location public when any enabled Offering has future availability", async () => {
		const checked: string[] = [];
		const result = await hasFutureAvailabilityForAnyOffering(
			[{ id: "long" }, { id: "short" }],
			async (offeringId) => {
				checked.push(offeringId);
				return offeringId === "short";
			},
		);

		expect(result).toBe(true);
		expect(checked).toEqual(["long", "short"]);
	});
});
