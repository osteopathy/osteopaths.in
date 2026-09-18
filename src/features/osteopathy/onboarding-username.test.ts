import { describe, expect, it, vi } from "vitest";

process.env.DATABASE_URL ??= "http://localhost";
process.env.DATABASE_AUTH_TOKEN ??= "test";

const { serviceSlugExistsMock } = vi.hoisted(() => ({
	serviceSlugExistsMock: vi.fn(async (slug: string) => slug === "photography"),
}));

vi.mock("#/lib/service-registry.server", () => ({
	serviceSlugExists: serviceSlugExistsMock,
}));

describe("resolveUniqueUsername", () => {
	it("skips a candidate that collides with an existing Service slug", async () => {
		const { resolveUniqueUsername } = await import("./onboarding.server");
		const fakeDatabase = {
			query: {
				serviceProviderTable: {
					// No existing provider ever owns any candidate username in this test -
					// the only thing forcing a retry is the reserved Service slug.
					findFirst: vi.fn(async () => undefined),
				},
			},
		} as unknown as Parameters<typeof resolveUniqueUsername>[0];

		const username = await resolveUniqueUsername(fakeDatabase, "Photography Studio");

		expect(username).toBe("photography-studio");
		expect(serviceSlugExistsMock).toHaveBeenCalledWith("photography-studio");
	});

	it("skips a base candidate that exactly equals a reserved Service slug", async () => {
		const { resolveUniqueUsername } = await import("./onboarding.server");
		const fakeDatabase = {
			query: {
				serviceProviderTable: {
					findFirst: vi.fn(async () => undefined),
				},
			},
		} as unknown as Parameters<typeof resolveUniqueUsername>[0];

		const username = await resolveUniqueUsername(fakeDatabase, "photography");

		expect(username).toBe("photography-2");
		expect(serviceSlugExistsMock).toHaveBeenCalledWith("photography");
		expect(serviceSlugExistsMock).toHaveBeenCalledWith("photography-2");
	});

	it("does not skip a candidate that is not a reserved Service slug", async () => {
		const { resolveUniqueUsername } = await import("./onboarding.server");
		const fakeDatabase = {
			query: {
				serviceProviderTable: {
					findFirst: vi.fn(async () => undefined),
				},
			},
		} as unknown as Parameters<typeof resolveUniqueUsername>[0];

		const username = await resolveUniqueUsername(fakeDatabase, "Dr Priya Sharma");

		expect(username).toBe("dr-priya-sharma");
	});
});
