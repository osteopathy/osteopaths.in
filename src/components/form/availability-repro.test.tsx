// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Form from "./index";

afterEach(() => {
	cleanup();
});

describe("availability mode switching", () => {
	it("mounts detailed weekday field lists without a render loop", async () => {
		render(
			<Form
				fields={{
					availabilityMode: {
						type: "radio-group",
						label: "Availability setup",
						defaultValue: "simple",
						items: [
							{ label: "Simple", value: "simple" },
							{ label: "Detailed", value: "weekly" },
						],
					},
					weekly: {
						type: "fieldset",
						showIf: ["availabilityMode", "eq", "weekly"],
						fields: {
							monday: {
								type: "fieldlist",
								variant: "enhanced",
								label: "Monday hours",
								defaultValue: [{ gp: { startTime: "09:00", endTime: "17:00" } }],
								field: {
									type: "fieldset",
									fields: {
										gp: {
											startTime: {
												type: "time",
												label: "Start time",
												defaultValue: "09:00",
											},
											endTime: {
												type: "time",
												label: "End time",
												defaultValue: "17:00",
											},
										},
									},
								},
							},
						},
					},
				}}
				onSubmit={() => {}}
			/>,
		);

		fireEvent.click(screen.getByRole("radio", { name: "Detailed" }));

		expect(await screen.findByText("Monday hours")).toBeTruthy();
	});
});
