import { describe, expect, it, vi } from "vitest";
import { serviceCommunityMembershipTable, serviceProviderTable } from "#/db/schema";

process.env.DATABASE_URL ??= "http://localhost";
process.env.DATABASE_AUTH_TOKEN ??= "test";

/**
 * Covers the ticket 04 "membership auto-derives from an approved Service
 * provider profile" contract at its actual wiring point:
 * `createServiceProviderProfile` (src/features/osteopathy/onboarding.server.ts),
 * shared by both the auto_approve onboarding path and the admin-approval
 * path (src/features/admin/services/applications.server.ts).
 */
const { fakeDb } = vi.hoisted(() => {
	let idCounter = 0;

	function makeQueryTable(findFirstResult: unknown = undefined) {
		return { findFirst: vi.fn(async () => findFirstResult) };
	}

	function thenable<T>(resolvedValue: T) {
		return { then: (resolve: (value: T) => unknown) => resolve(resolvedValue) };
	}

	function makeInsertMock() {
		return vi.fn((_table: unknown) => ({
			values: (values: unknown) => {
				const rows = Array.isArray(values) ? values : [values];
				return {
					...thenable(undefined),
					returning: vi.fn(async () =>
						rows.map((row) => ({ id: `row-${idCounter++}`, ...(row && typeof row === "object" ? row : {}) })),
					),
				};
			},
		}));
	}

	function makeUpdateMock() {
		return vi.fn((_table: unknown) => ({
			set: (_values: unknown) => ({ where: () => thenable(undefined) }),
		}));
	}

	const db: any = {
		query: {
			serviceTable: makeQueryTable({ id: "service-1", organizationId: "org-1", name: "Osteopathy", defaultOffering: null }),
			organizationTeamTable: makeQueryTable({ id: "team-1" }),
			organizationMemberTable: makeQueryTable({ id: "member-1" }),
			organizationTeamMemberTable: makeQueryTable({ id: "team-member-1" }),
		},
		insert: makeInsertMock(),
		update: makeUpdateMock(),
	};

	return { fakeDb: db };
});

vi.mock("#/db", () => ({ db: fakeDb }));

function baseInput(overrides: Record<string, unknown> = {}) {
	return {
		userId: "user-1",
		serviceId: "service-1",
		username: "provider-1",
		street: "1 Main St",
		city: "Pune",
		state: "MH",
		country: "India",
		supportPhone: "+911234567890",
		supportEmail: "provider@example.com",
		yearsOfExperience: 5,
		bufferBeforeMinutes: 0,
		bufferAfterMinutes: 0,
		credentials: [],
		servicesOffered: [],
		testimonials: [],
		videoTestimonials: [],
		socialLinks: [],
		patientGroups: [],
		...overrides,
	};
}

describe("createServiceProviderProfile — community room auto-join", () => {
	it("inserts an active service_community_membership row for the new provider's userId+serviceId", async () => {
		fakeDb.insert.mockClear();

		const { createServiceProviderProfile } = await import("./onboarding.server");
		await createServiceProviderProfile(fakeDb, baseInput() as any);

		const membershipCall = fakeDb.insert.mock.calls.find(([table]: [any]) => table === serviceCommunityMembershipTable);
		expect(membershipCall).toBeTruthy();
	});

	it("creates independent membership rows for two different Services for the same userId", async () => {
		fakeDb.insert.mockClear();
		const { createServiceProviderProfile } = await import("./onboarding.server");

		await createServiceProviderProfile(fakeDb, baseInput({ serviceId: "service-osteo", username: "provider-osteo" }) as any);
		await createServiceProviderProfile(fakeDb, baseInput({ serviceId: "service-photo", username: "provider-photo" }) as any);

		const membershipCalls = fakeDb.insert.mock.calls.filter(([table]: [any]) => table === serviceCommunityMembershipTable);
		expect(membershipCalls).toHaveLength(2);
	});

	it("still creates the service_provider row alongside the membership row", async () => {
		fakeDb.insert.mockClear();
		const { createServiceProviderProfile } = await import("./onboarding.server");
		await createServiceProviderProfile(fakeDb, baseInput() as any);

		const providerCall = fakeDb.insert.mock.calls.find(([table]: [any]) => table === serviceProviderTable);
		expect(providerCall).toBeTruthy();
	});
});
