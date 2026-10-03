// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MILESTONES, TASKS } from "./data";
import { LaunchPlanPage } from "./index";
import { STORAGE_KEY } from "./storage";

beforeEach(() => {
	window.localStorage.clear();
});

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

const goTo = (name: string) => fireEvent.click(screen.getByRole("tab", { name }));

function saved() {
	return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null") as Record<string, any> | null;
}

/** The "N of M tasks done" line in the sticky bar. */
function tasksDone() {
	const text = (document.querySelector("span[aria-live='polite']")?.textContent ?? "").replace(/\s+/g, " ").trim();
	return Number(text.split(" ")[0]);
}

function today() {
	const now = new Date();
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

describe("launch plan page", () => {
	it("opens on the overview with the real starting numbers", () => {
		render(<LaunchPlanPage />);
		expect(screen.getByRole("heading", { name: "15-week launch plan", level: 1 })).toBeTruthy();
		expect(screen.getByText("Where you start")).toBeTruthy();
		expect(screen.getByText("can be booked today")).toBeTruthy();
		expect(screen.getByText("Bengaluru", { selector: "p" })).toBeTruthy();
		expect(screen.getByText(new RegExp(`0 of ${TASKS.length}`))).toBeTruthy();
	});

	it("shows each section's content when its tab is chosen", () => {
		render(<LaunchPlanPage />);
		goTo("Preparation");
		expect(screen.getByText("Clean-launch preparation")).toBeTruthy();
		goTo("Weeks");
		expect(screen.getByText("Week 15")).toBeTruthy();
		goTo("Milestones");
		expect(screen.getByText(/Week 9: Soft launch proven/)).toBeTruthy();
		goTo("Traffic");
		expect(screen.getByText("Where the visitors come from")).toBeTruthy();
		goTo("Providers");
		expect(screen.getByText("What counts as a provider who is ready")).toBeTruthy();
		goTo("Social media");
		expect(screen.getByText("What to post")).toBeTruthy();
	});

	it("ticks a task, updates the progress and remembers it after a reload", async () => {
		const first = render(<LaunchPlanPage />);
		goTo("Preparation");
		const task = TASKS.find((entry) => entry.prep)!;
		fireEvent.click(screen.getByLabelText(task.title));
		expect(tasksDone()).toBe(1);
		await waitFor(() => expect(saved()?.done).toEqual({ [task.id]: true }));
		first.unmount();

		render(<LaunchPlanPage />);
		goTo("Preparation");
		await waitFor(() => expect((screen.getByLabelText(task.title) as HTMLInputElement).checked).toBe(true));
	});

	it("hides finished tasks when asked", () => {
		render(<LaunchPlanPage />);
		goTo("Preparation");
		const task = TASKS.find((entry) => entry.prep)!;
		fireEvent.click(screen.getByLabelText(task.title));
		expect(screen.getByLabelText(task.title)).toBeTruthy();
		fireEvent.click(screen.getByLabelText("Hide done"));
		expect(screen.queryByLabelText(task.title)).toBeNull();
	});

	it("filters tasks by who does them", () => {
		render(<LaunchPlanPage />);
		goTo("Preparation");
		const handOff = TASKS.find((entry) => entry.prep && entry.owner === "helper")!;
		const mine = TASKS.find((entry) => entry.prep && entry.owner === "you")!;
		fireEvent.change(screen.getByLabelText("Owner"), { target: { value: "helper" } });
		expect(screen.getByLabelText(handOff.title)).toBeTruthy();
		expect(screen.queryByLabelText(mine.title)).toBeNull();
	});

	it("saves a note on a task and shows a Has notes tag after a reload", async () => {
		const first = render(<LaunchPlanPage />);
		goTo("Preparation");
		const task = TASKS.find((entry) => entry.prep)!;
		const row = screen.getByLabelText(task.title).closest("li") as HTMLElement;
		fireEvent.change(within(row).getByLabelText("Your notes"), { target: { value: "Ask the designer" } });
		expect(within(row).getByText("Has notes")).toBeTruthy();
		await waitFor(() => expect(saved()?.notes?.[task.id]).toBe("Ask the designer"));
		first.unmount();

		render(<LaunchPlanPage />);
		goTo("Preparation");
		await waitFor(() => expect(within(screen.getByLabelText(task.title).closest("li") as HTMLElement).getByText("Has notes")).toBeTruthy());
	});

	it("shows dates for every week once a start day is chosen, and marks the current week", async () => {
		render(<LaunchPlanPage />);
		goTo("Weeks");
		expect(screen.queryByText("This week")).toBeNull();
		fireEvent.change(screen.getByLabelText("Week 1 starts on"), { target: { value: today() } });
		await waitFor(() => expect(screen.getByText("This week")).toBeTruthy());
		expect(saved()?.startDate).toBe(today());
	});

	it("passes a milestone only when every criterion is ticked", () => {
		render(<LaunchPlanPage />);
		goTo("Milestones");
		const milestone = MILESTONES[0];
		const section = screen.getByText(new RegExp(`Week ${milestone.week}: ${milestone.title}`)).closest("section") as HTMLElement;
		expect(within(section).getByText("Not yet")).toBeTruthy();
		milestone.criteria.forEach((criterion, index) => {
			fireEvent.click(within(section).getByLabelText(criterion));
			if (index < milestone.criteria.length - 1) expect(within(section).queryByText("Passed")).toBeNull();
		});
		expect(within(section).getByText("Passed")).toBeTruthy();
		expect(screen.getByText("1 of 6 passed")).toBeTruthy();
	});

	it("recalculates the people to contact when the numbers change, and remembers them", async () => {
		const first = render(<LaunchPlanPage />);
		goTo("Providers");
		const before = Number(within(screen.getByText("people to contact a week").parentElement as HTMLElement).getAllByText(/^\d+$/)[0].textContent);
		expect(before).toBeGreaterThan(30);
		fireEvent.change(screen.getByLabelText("Providers wanted"), { target: { value: "50" } });
		const after = Number(within(screen.getByText("people to contact a week").parentElement as HTMLElement).getAllByText(/^\d+$/)[0].textContent);
		expect(after).toBeLessThan(before);
		await waitFor(() => expect(saved()?.outreach?.target).toBe(50));
		first.unmount();

		render(<LaunchPlanPage />);
		goTo("Providers");
		await waitFor(() => expect((screen.getByLabelText("Providers wanted") as HTMLInputElement).value).toBe("50"));
	});

	it("copies a message script", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.assign(navigator, { clipboard: { writeText } });
		render(<LaunchPlanPage />);
		goTo("Providers");
		const script = screen.getByText("First message to a provider").closest("div")!.parentElement as HTMLElement;
		fireEvent.click(within(script).getByRole("button", { name: "Copy" }));
		await waitFor(() => expect(writeText).toHaveBeenCalled());
		expect(writeText.mock.calls[0][0]).toContain("15-minute call");
	});

	it("copies the whole plan as text, with the city in it", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.assign(navigator, { clipboard: { writeText } });
		render(<LaunchPlanPage />);
		fireEvent.change(screen.getByLabelText("Launch city"), { target: { value: "Cuttack" } });
		fireEvent.click(screen.getByRole("button", { name: "Copy plan as text" }));
		await waitFor(() => expect(writeText).toHaveBeenCalled());
		expect(writeText.mock.calls[0][0]).toContain("Launch plan for Cuttack: 15 weeks");
	});

	it("needs two clicks to erase everything", async () => {
		render(<LaunchPlanPage />);
		goTo("Preparation");
		const task = TASKS.find((entry) => entry.prep)!;
		fireEvent.click(screen.getByLabelText(task.title));
		fireEvent.click(screen.getByRole("button", { name: "Reset everything" }));
		expect(tasksDone()).toBe(1);
		fireEvent.click(screen.getByRole("button", { name: /Click again to erase/ }));
		expect(tasksDone()).toBe(0);
	});

	it("still opens when the saved data is damaged", async () => {
		window.localStorage.setItem(STORAGE_KEY, "{not json");
		render(<LaunchPlanPage />);
		expect(screen.getByRole("heading", { name: "15-week launch plan", level: 1 })).toBeTruthy();
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ done: { "not-a-task": true }, view: { tab: "nowhere" } }));
		cleanup();
		render(<LaunchPlanPage />);
		await waitFor(() => expect(tasksDone()).toBe(0));
	});
});
