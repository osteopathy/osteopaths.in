// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { NOTIFICATIONS } from "./data";
import { NotificationsPlanPage } from "./index";

const firstRelease = NOTIFICATIONS.filter((notification) => notification.release1).length;

beforeEach(() => {
	window.localStorage.clear();
});

afterEach(() => {
	cleanup();
});

/** The summary line, for example "16 in the first release · 16 WhatsApp · 16 email". */
function summary() {
	return (document.querySelector("[aria-live='polite']")?.textContent ?? "").replace(/\s+/g, " ");
}

function card(title: string) {
	return screen.getByRole("heading", { name: title, level: 3 }).closest("article") as HTMLElement;
}

describe("notifications plan page", () => {
	it("starts on the first release, on both channels, with every audience shown", () => {
		render(<NotificationsPlanPage />);
		expect(summary()).toBe(`${firstRelease} in the first release · ${firstRelease} WhatsApp · ${firstRelease} email`);
		expect(screen.getByRole("heading", { name: "To the patient", level: 2 })).toBeTruthy();
		expect(screen.getByRole("heading", { name: "To the provider", level: 2 })).toBeTruthy();
		expect(screen.getByRole("heading", { name: "To the admin team", level: 2 })).toBeTruthy();
	});

	it("filters by audience", () => {
		render(<NotificationsPlanPage />);
		fireEvent.click(screen.getByRole("button", { name: "Providers" }));
		expect(screen.queryByRole("heading", { name: "To the patient", level: 2 })).toBeNull();
		expect(screen.getByRole("heading", { name: "To the provider", level: 2 })).toBeTruthy();
	});

	it("adds a message to the first release and updates the counts and the export", async () => {
		render(<NotificationsPlanPage />);
		const noShow = within(card("Marked as a no-show"));
		fireEvent.click(noShow.getByLabelText("In the first release"));
		expect(summary()).toContain(`${firstRelease + 1} in the first release`);

		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.assign(navigator, { clipboard: { writeText } });
		fireEvent.click(screen.getByRole("button", { name: `Copy ${firstRelease + 1} WhatsApp templates` }));
		await waitFor(() => expect(writeText).toHaveBeenCalled());
		expect(writeText.mock.calls[0][0]).toContain("[patient-no-show]");
	});

	it("leaves a message out of a channel when that channel is switched off", async () => {
		render(<NotificationsPlanPage />);
		fireEvent.click(within(card("Booking confirmed")).getByLabelText("WhatsApp"));
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.assign(navigator, { clipboard: { writeText } });
		fireEvent.click(screen.getByRole("button", { name: /^Copy \d+ WhatsApp templates$/ }));
		await waitFor(() => expect(writeText).toHaveBeenCalled());
		expect(writeText.mock.calls[0][0]).not.toContain("[patient-booking-confirmed]");
	});

	it("shows example values by default and the {{variables}} when switched off", () => {
		render(<NotificationsPlanPage />);
		fireEvent.click(screen.getByRole("button", { name: "Expand all" }));
		expect(screen.getAllByText(/Anjali Mehta/).length).toBeGreaterThan(0);
		fireEvent.click(screen.getByLabelText("Show example values"));
		expect(screen.getAllByText("{{patient_name}}").length).toBeGreaterThan(0);
	});

	it("remembers the choices after a reload, and resets them on request", async () => {
		const first = render(<NotificationsPlanPage />);
		fireEvent.click(within(card("Marked as a no-show")).getByLabelText("In the first release"));
		await waitFor(() => expect(window.localStorage.getItem("carepath:notifications-plan:v1")).toContain("patient-no-show"));
		first.unmount();

		render(<NotificationsPlanPage />);
		await waitFor(() => expect(summary()).toContain(`${firstRelease + 1} in the first release`));

		fireEvent.click(screen.getByRole("button", { name: "Reset choices" }));
		expect(summary()).toContain(`${firstRelease} in the first release`);
	});

	it("shows only the first release when asked", () => {
		render(<NotificationsPlanPage />);
		fireEvent.click(screen.getByLabelText("Only the first release"));
		expect(screen.queryByRole("heading", { name: "Marked as a no-show", level: 3 })).toBeNull();
		expect(screen.getByRole("heading", { name: "Booking confirmed", level: 3 })).toBeTruthy();
	});
});
