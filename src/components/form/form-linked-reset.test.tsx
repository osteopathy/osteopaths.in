// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import Form from "./index";

afterEach(() => {
	cleanup();
});

describe("Form linked field behavior", () => {
	it("resets dependent fields without triggering their validation state", async () => {
		render(
			<Form
				fields={{
					source: {
						type: "text",
						label: "Source",
						linked: () => ({ path: "dependent", value: "" }),
					},
					dependent: {
						type: "text",
						label: "Dependent",
						required: "Dependent is required",
						validateOn: "change",
					},
				}}
				onSubmit={() => { }}
			/>,
		);

		const sourceInput = screen.getByLabelText(/Source/) as HTMLInputElement;
		const dependentInput = screen.getByLabelText(/Dependent/) as HTMLInputElement;

		fireEvent.change(dependentInput, { target: { value: "existing value" } });
		expect(dependentInput.value).toBe("existing value");

		fireEvent.change(sourceInput, { target: { value: "trigger reset" } });

		await waitFor(() => {
			expect((screen.getByLabelText(/Dependent/) as HTMLInputElement).value).toBe("");
		});

		expect(screen.queryByRole("alert")).toBeNull();
	});
});
