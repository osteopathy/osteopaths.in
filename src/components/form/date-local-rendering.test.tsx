// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { FieldType } from "./type";

afterEach(() => {
	cleanup();
});

describe("date fields", () => {
	it("renders the browser-local date for a positive UTC offset", () => {
		const previousTimeZone = process.env.TZ;
		process.env.TZ = "Asia/Kolkata";

		try {
			const date = new Date("2026-08-06T20:30:00.000Z");
			expect(date.toISOString().slice(0, 10)).toBe("2026-08-06");

			render(
				<FieldType
					type="date"
					name="appointmentDate"
					value={date}
					onBlur={() => {}}
					onValueChange={() => {}}
				/>,
			);

			expect(screen.getByDisplayValue("2026-08-07")).toBeTruthy();
		} finally {
			if (previousTimeZone === undefined) {
				delete process.env.TZ;
			} else {
				process.env.TZ = previousTimeZone;
			}
		}
	});
});
