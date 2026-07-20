// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import Form from "./index";

afterEach(() => {
	cleanup();
});

describe("Form async item loading", () => {
	it("loads async items once for the mounted field and does not refetch on unrelated typing", async () => {
		const loadItems = vi.fn(async () => [
			{ label: "Async Systems", value: "async-systems" },
			{ label: "Mentoring Ops", value: "mentoring-ops" },
		]);

		render(
			<Form
				fields={{
					notes: {
						type: "text",
						label: "Notes",
					},
					track: {
						type: "radio-group",
						label: "Track",
						items: loadItems,
					},
				}}
				onSubmit={() => { }}
			/>,
		);

		expect(screen.getByText("Loading...")).toBeTruthy();

		await waitFor(() => {
			expect(screen.getByText("Async Systems")).toBeTruthy();
			expect(screen.getByText("Mentoring Ops")).toBeTruthy();
		});

		expect(loadItems).toHaveBeenCalledTimes(1);

		fireEvent.change(screen.getByLabelText(/Notes/), {
			target: { value: "typing should not reload items" },
		});

		await waitFor(() => {
			expect((screen.getByLabelText(/Notes/) as HTMLInputElement).value).toBe(
				"typing should not reload items",
			);
		});

		expect(loadItems).toHaveBeenCalledTimes(1);
		expect(screen.queryByText("Loading...")).toBeNull();
	});
});
