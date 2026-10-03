// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QUESTIONS, TOP_BLOCKERS, lawyerQuestions } from "./data";
import { LaunchRisksPage } from "./index";
import { STORAGE_KEY } from "./storage";

beforeEach(() => {
	window.localStorage.clear();
});

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

function saved() {
	return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null") as Record<string, any> | null;
}

/** The "Showing N of M" line. */
function shown() {
	const text = (document.querySelector("p[aria-live='polite']")?.textContent ?? "").replace(/\s+/g, " ");
	return Number(/Showing (\d+) of/.exec(text)?.[1]);
}

function card(id: string) {
	return document.getElementById(`q-${id}`) as HTMLDetailsElement;
}

describe("launch risks page", () => {
	it("opens with the not-legal-advice notice, the date and all the questions", () => {
		render(<LaunchRisksPage />);
		expect(screen.getByRole("heading", { name: /Launch risks/, level: 1 })).toBeTruthy();
		const notice = screen.getByRole("note");
		expect(notice.textContent).toMatch(/not legal advice/i);
		expect(notice.textContent).toMatch(/2026-10-03/);
		expect(shown()).toBe(QUESTIONS.length);
		expect(screen.getAllByRole("heading", { level: 3 }).length).toBeGreaterThanOrEqual(TOP_BLOCKERS.length);
	});

	it("filters by topic, risk and words, and hides settled questions", () => {
		render(<LaunchRisksPage />);
		fireEvent.change(screen.getByLabelText("Topic"), { target: { value: "data" } });
		const dataCount = QUESTIONS.filter((question) => question.topic === "data").length;
		expect(shown()).toBe(dataCount);

		fireEvent.change(screen.getByLabelText("Topic"), { target: { value: "all" } });
		fireEvent.change(screen.getByLabelText("Risk"), { target: { value: "high" } });
		expect(shown()).toBe(QUESTIONS.filter((question) => question.risk === "high").length);

		fireEvent.change(screen.getByLabelText("Risk"), { target: { value: "all" } });
		fireEvent.change(screen.getByLabelText("Search the questions"), { target: { value: "osteopathy" } });
		expect(card("osteopathy-status")).toBeTruthy();
		expect(card("claims")).toBeNull();

		fireEvent.change(screen.getByLabelText("Search the questions"), { target: { value: "zzzznotfound" } });
		expect(screen.getByText("Nothing matches these filters.")).toBeTruthy();
	});

	it("opens the right answers from a top blocker and clears the filters", () => {
		render(<LaunchRisksPage />);
		fireEvent.change(screen.getByLabelText("Topic"), { target: { value: "data" } });
		const blocker = TOP_BLOCKERS.find((entry) => entry.title === "Testimonials and health claims")!;
		fireEvent.click(within(screen.getByRole("heading", { name: blocker.title }).closest("li") as HTMLElement).getByRole("button", { name: /Read the 2 answers/ }));
		expect(shown()).toBe(QUESTIONS.length);
		expect(card("testimonials").open).toBe(true);
		expect(card("claims").open).toBe(true);
		expect(card("employer-object").open).toBe(false);
	});

	it("changes a question's status, updates the counts and remembers it after a reload", async () => {
		const first = render(<LaunchRisksPage />);
		const question = QUESTIONS.find((entry) => entry.id === "claims")!;
		fireEvent.change(screen.getByLabelText(`Status of: ${question.question}`), { target: { value: "asked" } });
		expect(document.querySelector("p[aria-live='polite']")?.textContent).toMatch(/1 asked the lawyer/);
		await waitFor(() => expect(saved()?.status).toEqual({ claims: "asked" }));
		first.unmount();

		render(<LaunchRisksPage />);
		await waitFor(() => expect((screen.getByLabelText(`Status of: ${question.question}`) as HTMLSelectElement).value).toBe("asked"));
	});

	it("saves a note on a question and shows a Has notes tag", async () => {
		const first = render(<LaunchRisksPage />);
		const question = QUESTIONS.find((entry) => entry.id === "osteopathy-status")!;
		fireEvent.change(screen.getByLabelText(`Notes on: ${question.question}`), { target: { value: "Asked the association" } });
		expect(within(card("osteopathy-status")).getByText("Has notes")).toBeTruthy();
		await waitFor(() => expect(saved()?.notes?.["osteopathy-status"]).toBe("Asked the association"));
		first.unmount();

		render(<LaunchRisksPage />);
		await waitFor(() => expect(within(card("osteopathy-status")).getByText("Has notes")).toBeTruthy());
	});

	it("remembers the filters and which questions are open", async () => {
		const first = render(<LaunchRisksPage />);
		fireEvent.change(screen.getByLabelText("Risk"), { target: { value: "high" } });
		fireEvent.click(screen.getByLabelText("Hide settled"));
		await waitFor(() => expect(saved()?.view?.risk).toBe("high"));
		first.unmount();

		render(<LaunchRisksPage />);
		await waitFor(() => expect((screen.getByLabelText("Risk") as HTMLSelectElement).value).toBe("high"));
		expect((screen.getByLabelText("Hide settled") as HTMLInputElement).checked).toBe(true);
	});

	it("copies the questions for the lawyer, highest risk first, and drops settled ones", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.assign(navigator, { clipboard: { writeText } });
		render(<LaunchRisksPage />);
		const settled = QUESTIONS.find((entry) => entry.id === "osteopathy-status")!;
		fireEvent.change(screen.getByLabelText(`Status of: ${settled.question}`), { target: { value: "done" } });
		fireEvent.click(screen.getByRole("button", { name: "Copy the questions for my lawyer" }));
		await waitFor(() => expect(writeText).toHaveBeenCalled());
		const text = writeText.mock.calls[0][0] as string;
		expect(text.startsWith("Questions for our lawyer before the launch")).toBe(true);
		expect(text).toContain("1. [high risk");
		expect(text).not.toContain(settled.lawyer!);
	});

	it("disables the lawyer button once every lawyer question is settled", async () => {
		const status = Object.fromEntries(lawyerQuestions().map((entry) => [entry.id, "done"]));
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ status }));
		render(<LaunchRisksPage />);
		await waitFor(() => expect((screen.getByRole("button", { name: "Copy the questions for my lawyer" }) as HTMLButtonElement).disabled).toBe(true));
	});

	it("copies the words to tell a provider", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.assign(navigator, { clipboard: { writeText } });
		render(<LaunchRisksPage />);
		const section = within(card("employer-object")).getByText("What to tell a provider").closest("section") as HTMLElement;
		fireEvent.click(within(section).getByRole("button", { name: "Copy" }));
		await waitFor(() => expect(writeText).toHaveBeenCalled());
		expect(writeText.mock.calls[0][0]).toContain("employment contract");
	});

	it("opens every outside source in a new tab without handing over the opener", () => {
		render(<LaunchRisksPage />);
		const links = Array.from(document.querySelectorAll("a[href^='https://']")) as HTMLAnchorElement[];
		const sources = links.filter((link) => !link.getAttribute("href")?.includes("wellbeing"));
		expect(sources.length).toBeGreaterThan(20);
		for (const link of sources) {
			expect(link.target, link.href).toBe("_blank");
			expect(link.rel, link.href).toContain("noopener");
		}
	});

	it("still opens when the saved data is damaged", () => {
		window.localStorage.setItem(STORAGE_KEY, "{not json");
		render(<LaunchRisksPage />);
		expect(screen.getByRole("heading", { name: /Launch risks/, level: 1 })).toBeTruthy();
		expect(shown()).toBe(QUESTIONS.length);
	});
});
