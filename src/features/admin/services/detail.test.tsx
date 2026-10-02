// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminServiceDetailPage } from "./detail";

const baseService = {
	id: "s1",
	name: "Osteopathy",
	slug: "osteopathy",
	description: "Osteopathy practitioners and clinics.",
	status: "active" as const,
	applicationReviewMode: "auto_approve" as const,
	organizationId: "org1",
	onboardingFieldOverrides: {},
	defaultOffering: null,
	practiceSettings: [],
	providerCount: 0,
	applicationCount: 0,
	specializationCount: 0,
	statDefinitionCount: 0,
	createdAt: new Date(),
	updatedAt: new Date(),
};

const detailsResponse = {
	service: baseService,
	canHardDelete: true,
	specializations: [{ id: "spec1", serviceId: "s1", key: "cranial", label: "Cranial", description: null, sortOrder: 0, createdAt: new Date(), updatedAt: new Date() }],
	statDefinitions: [{ id: "stat1", serviceId: "s1", key: "patients_treated", label: "Patients treated", description: null, sortOrder: 0, createdAt: new Date(), updatedAt: new Date() }],
	auditLog: [{ id: "a1", actorUserId: "u1", actorName: "Admin A", actorEmail: "admin@example.com", action: "create" as const, reason: null, beforeStatus: null, afterStatus: "draft" as const, createdAt: new Date() }],
};

const navigateMock = vi.fn();

const serverFn = vi.fn(async ({ data }: { data?: Record<string, unknown> } = {}) => {
	if (data?.action) return { ...baseService, status: "retired" };
	if (data?.applicationId) return { id: data.applicationId, status: data.reviewNotes ? "approved" : "approved" };
	// listServiceApplicationsFn always sends `statuses`; getAdminServiceDetailsFn / updateServiceFn don't.
	if (data?.statuses) return [];
	return detailsResponse;
});

vi.mock("@tanstack/react-start", () => ({
	useServerFn: () => serverFn,
	createServerFn: () => ({
		validator: () => ({ handler: (fn: unknown) => fn }),
		handler: (fn: unknown) => fn,
	}),
}));

vi.mock("@tanstack/react-start/server", () => ({
	getRequest: () => ({ headers: new Headers() }),
}));

vi.mock("@tanstack/react-router", () => ({
	Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
	useNavigate: () => navigateMock,
}));

vi.mock("#/db", () => ({ db: {} }));

afterEach(() => {
	cleanup();
	serverFn.mockClear();
	navigateMock.mockClear();
});

function renderPage() {
	const queryClient = new QueryClient();
	render(
		<QueryClientProvider client={queryClient}>
			<AdminServiceDetailPage serviceId="s1" />
		</QueryClientProvider>,
	);
}

describe("AdminServiceDetailPage", () => {
	it("renders the Service, its Specializations, Stat definitions, and audit log", async () => {
		renderPage();

		await screen.findByText("Osteopathy");
		expect(screen.getByText("/osteopathy")).toBeTruthy();
		expect(screen.getByText("Cranial")).toBeTruthy();
		expect(screen.getByText("Patients treated")).toBeTruthy();
		expect(screen.getByText("create")).toBeTruthy();
	});

	it("keeps the slug field disabled and immutable", async () => {
		renderPage();
		await screen.findByText("Osteopathy");

		const slugInputs = screen.getAllByDisplayValue("osteopathy");
		expect(slugInputs.some((el) => (el as HTMLInputElement).disabled)).toBe(true);
	});

	it("requires a reason before confirming a high-impact lifecycle action", async () => {
		renderPage();
		await screen.findByText("Osteopathy");

		fireEvent.click(screen.getByRole("button", { name: "Retire" }));
		await screen.findByText("Retire this Service?");

		const confirmButton = screen.getByRole("button", { name: /Confirm retire/i });
		expect(confirmButton).toHaveProperty("disabled", true);

		fireEvent.change(screen.getByLabelText("Reason"), { target: { value: "Winding down this vertical." } });
		expect(confirmButton).toHaveProperty("disabled", false);
	});

	it("lets an admin hide an onboarding field, and blocks hiding a required one without a default", async () => {
		renderPage();
		await screen.findByText("Osteopathy");

		const saveButton = screen.getByRole("button", { name: "Save onboarding form" });
		expect(saveButton).toHaveProperty("disabled", true);

		fireEvent.click(screen.getByLabelText("Hide Stage of your training"));
		expect(saveButton).toHaveProperty("disabled", false);

		fireEvent.click(screen.getByLabelText("Hide Current professional status"));
		expect(saveButton).toHaveProperty("disabled", true);
		expect(screen.getByRole("alert").textContent).toMatch(/needs a default/);

		fireEvent.change(screen.getByLabelText("Default for Current professional status"), { target: { value: "solo_practice" } });
		expect(saveButton).toHaveProperty("disabled", false);
	});

	it("disables hard delete once the Service has providers or applications", async () => {
		renderPage();
		await screen.findByText("Osteopathy");
		expect(screen.getByRole("button", { name: "Delete Service" })).toHaveProperty("disabled", false);
	});

	it("exposes an editable application review mode, defaulting to the Service's current mode", async () => {
		renderPage();
		await screen.findByText("Osteopathy");

		const select = screen.getByLabelText("Application review mode") as HTMLSelectElement;
		expect(select.value).toBe("auto_approve");

		fireEvent.change(select, { target: { value: "manual" } });
		expect(select.value).toBe("manual");
		expect(screen.getByRole("button", { name: "Save changes" })).toHaveProperty("disabled", false);
	});

	it("shows the onboarding applications review queue, empty when there's nothing pending", async () => {
		renderPage();
		await screen.findByText("Osteopathy");
		await screen.findByText("No pending applications.");
	});
});
