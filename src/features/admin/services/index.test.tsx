// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminServicesPage } from "./index";

const servicesResponse = [
	{
		id: "s1",
		name: "Osteopathy",
		slug: "osteopathy",
		description: "Osteopathy practitioners and clinics.",
		status: "active",
		organizationId: "org1",
		providerCount: 3,
		applicationCount: 1,
		specializationCount: 2,
		statDefinitionCount: 1,
		createdAt: new Date(),
		updatedAt: new Date(),
	},
];

const navigateMock = vi.fn();

const serverFn = vi.fn(async ({ data }: { data?: unknown } = {}) => {
	if (data && typeof data === "object" && "name" in data) {
		return { id: "new-service", name: (data as { name: string }).name, slug: "photography", description: "", status: "draft" };
	}
	return servicesResponse;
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
			<AdminServicesPage />
		</QueryClientProvider>,
	);
	return { queryClient };
}

describe("AdminServicesPage", () => {
	it("renders the service directory without throwing", async () => {
		serverFn.mockResolvedValueOnce([]);
		renderPage();

		await waitFor(() => {
			expect(screen.getByText("No services yet. Create the first one to get started.")).toBeTruthy();
		});
		expect(serverFn).toHaveBeenCalled();
	});

	it("lists services with their status and usage counts", async () => {
		renderPage();

		await screen.findByText("Osteopathy");
		expect(screen.getByText("active")).toBeTruthy();
		expect(screen.getByText("3 providers")).toBeTruthy();
		expect(screen.getByText("1 applications")).toBeTruthy();
	});

	it("auto-suggests an editable slug from the name", async () => {
		renderPage();
		await screen.findByText("Osteopathy");

		const nameInput = screen.getByLabelText("Name") as HTMLInputElement;
		fireEvent.change(nameInput, { target: { value: "Photography" } });

		const slugInput = screen.getByLabelText("Slug") as HTMLInputElement;
		expect(slugInput.value).toBe("photography");

		fireEvent.change(slugInput, { target: { value: "custom-slug" } });
		fireEvent.change(nameInput, { target: { value: "Photography Studio" } });
		expect((screen.getByLabelText("Slug") as HTMLInputElement).value).toBe("custom-slug");
	});

	it("creates a Service and navigates to its detail page", async () => {
		renderPage();
		await screen.findByText("Osteopathy");

		fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Photography" } });
		fireEvent.change(screen.getByLabelText("Description"), { target: { value: "Photographers and studios." } });
		fireEvent.click(screen.getByRole("button", { name: "Create Service" }));

		await waitFor(() => {
			expect(serverFn).toHaveBeenCalledWith({ data: { name: "Photography", slug: "photography", description: "Photographers and studios." } });
		});
		await waitFor(() => {
			expect(navigateMock).toHaveBeenCalledWith({ to: "/admin/services/$serviceId", params: { serviceId: "new-service" } });
		});
	});
});
