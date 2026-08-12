import { describe, expect, it } from "vitest";
import { requiresBookingConfigurationPauseConfirmation } from "./booking-lifecycle";

describe("requiresBookingConfigurationPauseConfirmation", () => {
	it("requires confirmation before removing a location's last enabled Offering", () => {
		expect(requiresBookingConfigurationPauseConfirmation(["offering-1"], [])).toBe(true);
	});

	it("does not require confirmation when an Offering remains enabled", () => {
		expect(requiresBookingConfigurationPauseConfirmation(["offering-1", "offering-2"], ["offering-2"])).toBe(false);
	});
});
