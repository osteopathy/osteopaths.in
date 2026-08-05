// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import Form from "./index";
import { defineForm } from "./schema";
import type { FieldRecord } from "./config";

function trimmedRequiredText(label: string, maxLength: number) {
	return (value: unknown) => {
		const text = String(value ?? "").trim();
		if (!text) {
			return `${label} is required`;
		}

		if (text.length > maxLength) {
			return `${label} must be at most ${maxLength} characters`;
		}

		return true;
	};
}

const feedbackFields = {
	category: {
		type: "radio-group",
		label: "Category",
		required: true,
		items: [
			{ label: "Bug report", value: "bug" },
			{ label: "Feature request", value: "idea" },
		],
	},
	title: {
		type: "text",
		label: "Title",
		required: true,
		validateOn: ["blur", "submit"],
		validator: trimmedRequiredText("Title", 120),
	},
	description: {
		type: "textarea",
		label: "Description",
		required: true,
		validateOn: ["blur", "submit"],
		validator: trimmedRequiredText("Description", 5000),
	},
} satisfies FieldRecord;

const feedbackSchema = defineForm(feedbackFields);

afterEach(() => {
	cleanup();
});

describe("feedback validation", () => {
	it("rejects blank and overlong feedback values in the schema", async () => {
		await expect(
			feedbackSchema["~standard"].validate({
				category: "",
				title: "   ",
				description: "  ",
			}),
		).resolves.toMatchObject({
			issues: [
				{ path: ["category"], message: "Category is required" },
				{ path: ["title"], message: "Title is required" },
				{ path: ["description"], message: "Description is required" },
			],
		});

		await expect(
			feedbackSchema["~standard"].validate({
				category: "bug",
				title: "x".repeat(121),
				description: "x".repeat(5001),
			}),
		).resolves.toMatchObject({
			issues: [
				{ path: ["title"], message: "Title must be at most 120 characters" },
				{ path: ["description"], message: "Description must be at most 5000 characters" },
			],
		});
	});

	it("shows field errors on submit and only submits once when the feedback form is valid", async () => {
		const onSubmit = vi.fn();

		render(<Form fields={feedbackFields} defaultValues={{ category: "bug" }} onSubmit={onSubmit} />);

		fireEvent.click(screen.getByRole("button", { name: "Submit" }));

		await waitFor(() => {
			expect(onSubmit).not.toHaveBeenCalled();
		});

		const [titleInput, descriptionInput] = screen.getAllByRole("textbox");
		fireEvent.change(titleInput, { target: { value: "Broken booking flow" } });
		fireEvent.change(descriptionInput, {
			target: { value: "The save button does not work." },
		});

		fireEvent.click(screen.getByRole("button", { name: "Submit" }));

		await waitFor(() => {
			expect(onSubmit).toHaveBeenCalledTimes(1);
		});

		expect(onSubmit).toHaveBeenCalledWith(
			{
				category: "bug",
				title: "Broken booking flow",
				description: "The save button does not work.",
			},
			expect.any(Function),
		);
	});
});
