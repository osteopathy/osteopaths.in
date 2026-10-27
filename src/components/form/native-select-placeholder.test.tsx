// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Form from "./index";

afterEach(() => {
	cleanup();
});

describe("native-select placeholder", () => {
	it("shows only the field's own empty choice, not a second generic one", () => {
		render(
			<Form
				fields={{
					locationId: {
						type: "native-select",
						label: "Practice location",
						items: [{ value: "none", label: "Select a location" }, { value: "loc-1", label: "Clinic Road" }],
						defaultValue: "none",
					},
				}}
				onSubmit={() => { }}
			/>,
		);

		const labels = screen.getAllByRole("option").map((option) => option.textContent);
		expect(labels).toEqual(["Select a location", "Clinic Road"]);
	});

	it("still adds the generic placeholder when no item stands for an empty choice", () => {
		render(
			<Form
				fields={{
					city: { type: "native-select", label: "City", items: [{ value: "pune", label: "Pune" }] },
				}}
				onSubmit={() => { }}
			/>,
		);

		expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Select an option", "Pune"]);
	});
});
