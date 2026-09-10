// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminUsersPage } from "./index";

const adminResponse = {
	rows: [
		{
			id: "u1",
			name: "Ada Lovelace",
			email: "ada@example.com",
			phone: null,
			role: "user",
			status: "verified",
			isAnonymous: false,
			createdAt: new Date(),
			services: [],
			providers: [],
			appointmentCount: 0,
			nextAppointment: null,
			lastAppointment: null,
		},
	],
	rowCount: 1,
	pageCount: 1,
	filterOptions: { services: [], providers: [] },
};

const loadAdminUsers = vi.fn(async ({ data }: { data: unknown }) => {
	if (typeof data === "object" && data !== null && "userId" in data) {
		return { removed: true };
	}
	return adminResponse;
});

vi.mock("@tanstack/react-start", () => ({
	useServerFn: () => loadAdminUsers,
	createServerFn: () => ({
		validator: () => ({ handler: (fn: unknown) => fn }),
	}),
}));

vi.mock("@tanstack/react-start/server", () => ({
	getRequest: () => ({ headers: new Headers() }),
}));

vi.mock("#/db", () => ({ db: {} }));

afterEach(() => {
	cleanup();
	loadAdminUsers.mockClear();
});

function renderPage() {
	const queryClient = new QueryClient();
	render(
		<QueryClientProvider client={queryClient}>
			<NuqsTestingAdapter>
				<AdminUsersPage />
			</NuqsTestingAdapter>
		</QueryClientProvider>,
	);
	return { queryClient };
}

describe("AdminUsersPage", () => {
	it("renders the data table without throwing", async () => {
		loadAdminUsers.mockResolvedValueOnce({ rows: [], rowCount: 0, pageCount: 1, filterOptions: { services: [], providers: [] } });
		renderPage();

		await waitFor(() => {
			expect(screen.getByText("No data available")).toBeTruthy();
		});
		expect(loadAdminUsers).toHaveBeenCalled();
	});

	it("selects the row on row click instead of opening the details sheet", async () => {
		renderPage();

		await screen.findByText("Ada Lovelace");

		fireEvent.click(screen.getByText("Ada Lovelace"));

		await waitFor(() => {
			expect(screen.getByText("1 selected")).toBeTruthy();
		});
		expect(screen.queryByText("User details")).toBeNull();
	});

	it("exposes per-row view details and set role actions without opening the sheet on click", async () => {
		renderPage();

		await screen.findByText("Ada Lovelace");

		fireEvent.click(screen.getByRole("button", { name: "Actions for Ada Lovelace" }));

		await waitFor(() => {
			expect(screen.getByText("View details")).toBeTruthy();
			expect(screen.getByText("Set role")).toBeTruthy();
			expect(screen.getByText("Delete user")).toBeTruthy();
		});
		expect(screen.queryByText("User details")).toBeNull();

		fireEvent.click(screen.getByText("View details"));

		await waitFor(() => {
			expect(screen.getByText("User details")).toBeTruthy();
		});
	});

	it("deletes a user only after the confirm dialog is confirmed", async () => {
		renderPage();

		await screen.findByText("Ada Lovelace");

		fireEvent.click(screen.getByRole("button", { name: "Actions for Ada Lovelace" }));
		await screen.findByText("Delete user");
		fireEvent.click(screen.getByText("Delete user"));

		await waitFor(() => {
			expect(screen.getByText("Delete Ada Lovelace?")).toBeTruthy();
		});
		expect(loadAdminUsers).not.toHaveBeenCalledWith({ data: { userId: "u1" } });

		fireEvent.click(screen.getByRole("button", { name: "Delete user" }));

		await waitFor(() => {
			expect(loadAdminUsers).toHaveBeenCalledWith({ data: { userId: "u1" } });
		});
	});
});