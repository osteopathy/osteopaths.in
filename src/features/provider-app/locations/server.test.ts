import { describe, expect, it } from "vitest";
import { validateScheduleWindows } from "./validation";

describe("validateScheduleWindows", () => {
	it("allows adjacent split windows at different locations", () => {
		expect(() => validateScheduleWindows([
			{ locationId: "a", weekday: "Mon", startTime: "09:00", endTime: "12:00" },
			{ locationId: "b", weekday: "Mon", startTime: "12:00", endTime: "17:00" },
		], [])).not.toThrow();
	});

	it("rejects overlaps and mixed date closures", () => {
		expect(() => validateScheduleWindows([
			{ locationId: "a", weekday: "Mon", startTime: "09:00", endTime: "12:00" },
			{ locationId: "b", weekday: "Mon", startTime: "11:00", endTime: "17:00" },
		], [])).toThrow("overlapping");
		expect(() => validateScheduleWindows([], [
			{ locationId: "a", date: "2026-08-07", startTime: null, endTime: null, disabled: true },
			{ locationId: "a", date: "2026-08-07", startTime: "09:00", endTime: "12:00" },
		])).toThrow("cannot mix");
	});

	it("allows a provider-wide date closure without a Practice location", () => {
		expect(() => validateScheduleWindows([], [{
			locationId: "",
			date: "2026-08-07",
			startTime: null,
			endTime: null,
			disabled: true,
		}])).not.toThrow();
	});
});
