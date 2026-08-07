// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Form from "./index";
import type { FormErrors } from "./validator";

afterEach(cleanup);

const fields = {
	title: {
		type: "text" as const,
		label: "Title",
	},
	weeklyWindows: {
		type: "fieldlist" as const,
		label: "Weekly windows",
		defaultValue: [{ locationId: "" }],
		field: {
			type: "fieldset" as const,
			label: "Weekly window",
			fields: {
				locationId: {
					type: "text" as const,
					label: "Location ID",
				},
			},
		},
	},
};

describe("server validation error paths", () => {
	it.each([
		["weeklyWindows.0.locationId", "dotted server error"],
		["weeklyWindows[0].locationId", "bracketed server error"],
	])("shows errors for %s on the rendered bracketed field name", (path, message) => {
		render(
			<Form
				fields={fields}
				errors={{ [path]: message }}
				onSubmit={() => {}}
			/>,
		);

		expect(screen.getByLabelText("Location ID").getAttribute("aria-invalid")).toBe("true");
		expect(screen.getByText(message)).toBeTruthy();
	});

	it("keeps exact top-level error paths working", () => {
		const errors: FormErrors = { title: "top-level server error" };
		render(<Form fields={fields} errors={errors} onSubmit={() => {}} />);

		expect(screen.getByLabelText("Title").getAttribute("aria-invalid")).toBe("true");
		expect(screen.getByText("top-level server error")).toBeTruthy();
	});
});
