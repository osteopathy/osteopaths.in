// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { FieldType } from "./type";

afterEach(() => {
	cleanup();
});

describe("calendar-date fields", () => {
	it("shows the stored day exactly, whatever the browser's time zone", () => {
		for (const timeZone of ["Asia/Kolkata", "America/Los_Angeles", "Pacific/Kiritimati"]) {
			process.env.TZ = timeZone;
			render(<FieldType type="calendar-date" name="day" value="2026-10-12" onBlur={() => {}} onValueChange={() => {}} />);
			expect(screen.getByDisplayValue("2026-10-12")).toBeTruthy();
			cleanup();
		}
		delete process.env.TZ;
	});

	it("hands back the picked day as a plain YYYY-MM-DD string, not a Date", () => {
		const onValueChange = vi.fn();
		render(<FieldType type="calendar-date" name="day" value="" onBlur={() => {}} onValueChange={onValueChange} />);
		fireEvent.change(screen.getByDisplayValue(""), { target: { value: "2026-10-12" } });
		expect(onValueChange).toHaveBeenCalledWith("2026-10-12");
	});
});
