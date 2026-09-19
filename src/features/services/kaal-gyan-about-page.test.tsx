// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KaalGyanAboutPage } from "./kaal-gyan-about-page";

vi.mock("@tanstack/react-router", () => ({
	Link: ({ children, to, params, ...rest }: { children: React.ReactNode; to: string; params?: Record<string, string> }) => (
		<a href={to.replace("$service", params?.service ?? "")} {...rest}>{children}</a>
	),
}));

vi.mock("#/components/ThemeToggle", () => ({ default: () => <button type="button">Theme</button> }));

afterEach(cleanup);

describe("KaalGyanAboutPage", () => {
	it("introduces Kaal Gyan in the official site's words", () => {
		render(<KaalGyanAboutPage />);

		expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("clarity");
		expect(screen.getByText(/intuitive guidance and scanning service offered through the Art of Living/)).toBeTruthy();
	});

	it("walks through the four pillars, five focus areas and the session steps", () => {
		render(<KaalGyanAboutPage />);

		for (const pillar of ["Intuitive Guidance", "1:1 Sessions", "Flexible Scheduling", "Universal Approach"]) {
			expect(screen.getByRole("heading", { name: pillar })).toBeTruthy();
		}
		for (const area of ["Clarity", "Health", "Wealth", "Relationships", "Career"]) {
			expect(screen.getByText(area, { selector: "summary" })).toBeTruthy();
		}
		for (const step of ["Book", "Connect", "Scan", "Receive"]) {
			expect(screen.getByRole("heading", { name: step })).toBeTruthy();
		}
	});

	it("states plainly that it is not medical, legal or financial advice", () => {
		render(<KaalGyanAboutPage />);

		expect(screen.getByRole("heading", { name: "Guidance, not a guarantee." })).toBeTruthy();
		expect(screen.getAllByText(/not a substitute for medical, legal, or financial advice/).length).toBeGreaterThan(0);
	});

	it("cycles through the quotes from the official site", () => {
		render(<KaalGyanAboutPage />);

		expect(screen.getByText(/Discover clarity when uncertainty clouds your path\. Scanning reveals/)).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: "Next quote" }));
		expect(screen.getByText(/Tapping into the intuitive space/, { selector: "blockquote p" })).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: "Previous quote" }));
		expect(screen.getByText(/Discover clarity when uncertainty clouds your path\. Scanning reveals/)).toBeTruthy();
	});

	it("links into this Service's directory and onboarding, and out to the official site safely", () => {
		render(<KaalGyanAboutPage />);

		const directory = document.querySelector("#directory") as HTMLElement;
		expect(within(directory).getByRole("link", { name: /Find a scanner/ }).getAttribute("href")).toBe("/kaal-gyan");
		expect(within(directory).getByRole("link", { name: /Apply to be listed/ }).getAttribute("href")).toBe("/kaal-gyan/onboarding");

		const external = screen.getAllByRole("link", { name: /official site|Art of Living|Gurudev on time scanners/i }).filter((link) => link.getAttribute("href")?.startsWith("http"));
		expect(external.length).toBeGreaterThan(0);
		for (const link of external) {
			expect(link.getAttribute("target")).toBe("_blank");
			expect(link.getAttribute("rel")).toContain("noreferrer");
		}
	});
});
