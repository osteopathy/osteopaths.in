// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { KaalGyanPresentationPage } from "./kaal-gyan-presentation-page";
import { FIT_STATUS_LABEL, fitRows, nextSteps } from "./kaal-gyan-presentation-content";

vi.mock("@tanstack/react-router", () => ({
	Link: ({ children, to, params, ...rest }: { children: React.ReactNode; to: string; params?: Record<string, string> }) => (
		<a href={to.replace("$service", params?.service ?? "")} {...rest}>{children}</a>
	),
}));

// jsdom has neither of these, and motion's scroll and viewport hooks need them.
beforeAll(() => {
	class NoopObserver {
		observe() {}
		unobserve() {}
		disconnect() {}
		takeRecords() { return []; }
	}
	vi.stubGlobal("IntersectionObserver", NoopObserver);
	vi.stubGlobal("ResizeObserver", NoopObserver);
	window.matchMedia ??= ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
	Element.prototype.scrollIntoView = vi.fn();
});

afterEach(cleanup);

describe("KaalGyanPresentationPage", () => {
	it("opens with a headline whose words are separated for readers and copy-paste", () => {
		render(<KaalGyanPresentationPage />);

		expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Kaal Gyan, made bookable.");
	});

	it("has a slide for every part of the story, reachable from the slide dots", () => {
		render(<KaalGyanPresentationPage />);

		for (const id of ["top", "what", "journey", "tour", "fit", "run", "next", "live"]) {
			expect(document.getElementById(id), id).toBeTruthy();
		}
		const dots = within(screen.getByRole("navigation", { name: "Presentation slides" })).getAllByRole("button");
		expect(dots).toHaveLength(8);

		fireEvent.click(screen.getByRole("button", { name: "How well it fits" }));
		expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
	});

	it("advances a slide with the right arrow key", () => {
		const scrollIntoView = vi.fn();
		Element.prototype.scrollIntoView = scrollIntoView;
		render(<KaalGyanPresentationPage />);

		fireEvent.keyDown(window, { key: "ArrowRight" });

		expect(scrollIntoView).toHaveBeenCalledTimes(1);
		expect(scrollIntoView.mock.instances[0]).toBe(document.getElementById("what"));
	});

	it("lists every fit row with its status, and is honest about what is not there yet", () => {
		render(<KaalGyanPresentationPage />);

		const rows = within(document.getElementById("fit") as HTMLElement).getAllByRole("listitem");
		expect(rows).toHaveLength(fitRows.length);

		const gaps = fitRows.filter((row) => row.status === "gap");
		expect(gaps.length).toBeGreaterThan(0);
		for (const gap of gaps) {
			const row = screen.getByText(gap.need).closest("li") as HTMLElement;
			expect(within(row).getByText(FIT_STATUS_LABEL.gap)).toBeTruthy();
		}
	});

	it("presents next steps as proposals, not commitments", () => {
		render(<KaalGyanPresentationPage />);

		const section = document.getElementById("next") as HTMLElement;
		expect(within(section).getAllByText(/Proposed/)).toHaveLength(nextSteps.length);
		expect(within(section).getByText(/None is scheduled yet/)).toBeTruthy();
	});

	it("links to the live Kaal Gyan pages and out to the official site safely", () => {
		render(<KaalGyanPresentationPage />);

		const live = document.getElementById("live") as HTMLElement;
		expect(within(live).getByRole("link", { name: /Directory/ }).getAttribute("href")).toBe("/kaal-gyan");
		expect(within(live).getByRole("link", { name: /About page/ }).getAttribute("href")).toBe("/kaal-gyan/about");
		expect(within(live).getByRole("link", { name: /Apply as a scanner/ }).getAttribute("href")).toBe("/kaal-gyan/onboarding");

		const official = within(live).getByRole("link", { name: /Official Kaal Gyan site/ });
		expect(official.getAttribute("target")).toBe("_blank");
		expect(official.getAttribute("rel")).toContain("noreferrer");
	});

	it("says plainly that Kaal Gyan is not a medical, legal or financial service", () => {
		render(<KaalGyanPresentationPage />);

		expect(screen.getByText(/not a medical, legal or financial service/)).toBeTruthy();
	});
});

describe("fit rows", () => {
	it("keep every gap and setup note tied to a stated reason", () => {
		for (const row of fitRows.filter((r) => r.status !== "ready")) {
			expect(row.support.length, row.need).toBeGreaterThan(40);
		}
	});
});
