import { describe, expect, it, vi } from "vitest";
import { serviceProviderTable } from "#/db/schema";

process.env.DATABASE_URL ??= "http://localhost";
process.env.DATABASE_AUTH_TOKEN ??= "test";

const { fakeDb, sessionMock, serviceSlugExistsMock } = vi.hoisted(() => {
	let idCounter = 0;

	function makeQueryTable(findFirstResult: unknown = undefined, findManyResult: unknown[] = []) {
		return {
			findFirst: vi.fn(async () => findFirstResult),
			findMany: vi.fn(async () => findManyResult),
		};
	}

	function thenable<T>(resolvedValue: T) {
		return {
			then: (resolve: (value: T) => unknown) => resolve(resolvedValue),
		};
	}

	function makeInsertMock() {
		return vi.fn((_table: unknown) => ({
			values: (values: unknown) => {
				const rows = Array.isArray(values) ? values : [values];
				return {
					...thenable(undefined),
					returning: vi.fn(async () =>
						rows.map((row) => ({
							id: `row-${idCounter++}`,
							...(row && typeof row === "object" ? row : {}),
						})),
					),
				};
			},
		}));
	}

	function makeUpdateMock() {
		return vi.fn((_table: unknown) => ({
			set: (values: unknown) => ({
				where: () => ({
					...thenable(undefined),
					returning: vi.fn(async () => [
						{ id: `updated-${idCounter++}`, ...(values && typeof values === "object" ? values : {}) },
					]),
				}),
			}),
		}));
	}

	const db: any = {
		query: {
			serviceTable: makeQueryTable(undefined),
			userApplicationTable: makeQueryTable(undefined),
			serviceProviderTable: makeQueryTable(undefined, []),
			organizationTeamTable: makeQueryTable({ id: "team-1" }),
			organizationMemberTable: makeQueryTable(undefined),
			organizationTeamMemberTable: makeQueryTable(undefined),
		},
		insert: makeInsertMock(),
		update: makeUpdateMock(),
		transaction: async (cb: (tx: unknown) => unknown) => cb(db),
	};

	return {
		fakeDb: db,
		sessionMock: vi.fn(async () => ({ user: { id: "user-1", email: "user@example.com", name: "Dr. Test" } })),
		serviceSlugExistsMock: vi.fn(async () => false),
	};
});

vi.mock("#/db", () => ({ db: fakeDb }));
vi.mock("#/lib/auth", () => ({ auth: { api: { getSession: sessionMock } } }));
vi.mock("#/lib/service-registry.server", () => ({ serviceSlugExists: serviceSlugExistsMock }));

function basePayload(overrides: Record<string, unknown> = {}) {
	return {
		service: "osteopathy",
		fullName: "Dr. Test",
		email: "applicant@example.com",
		description: "A short bio.",
		careerStatus: "solo_practice",
		professionalRole: "practicing_osteopath",
		practiceContext: "solo_private_practice",
		practiceModel: "solo",
		primarySpecialization: "Sports injury",
		patientGroups: ["adults"],
		photo: "https://files.example.com/photo.png",
		placeName: "Test Clinic",
		address: { street: "123 Main St", city: "Pune", state: "MH", postalCode: "411001", country: "India" },
		supportPhone: "+911234567890",
		whatsappNumber: "",
		supportEmail: "support@example.com",
		yearsOfExperience: "5",
		patientsTreated: "500",
		bookingLink: "",
		googleMapLink: "",
		timezone: "Asia/Kolkata",
		bufferBefore: 0,
		bufferAfter: 0,
		availabilityMode: "simple",
		simpleAvailability: { opensAt: "09:00", closesAt: "17:00", workingDays: ["monday", "tuesday"] },
		weekly: {},
		services: [],
		testimonials: [],
		videoTestimonials: [],
		credentials: [],
		socialLinks: [],
		...overrides,
	};
}

function resetFakeDb() {
	fakeDb.query.serviceTable.findFirst.mockReset().mockResolvedValue(undefined);
	fakeDb.query.userApplicationTable.findFirst.mockReset().mockResolvedValue(undefined);
	fakeDb.query.serviceProviderTable.findFirst.mockReset().mockResolvedValue(undefined);
	fakeDb.query.serviceProviderTable.findMany.mockReset().mockResolvedValue([]);
	fakeDb.query.organizationTeamTable.findFirst.mockReset().mockResolvedValue({ id: "team-1" });
	fakeDb.query.organizationMemberTable.findFirst.mockReset().mockResolvedValue(undefined);
	fakeDb.query.organizationTeamMemberTable.findFirst.mockReset().mockResolvedValue(undefined);
	fakeDb.insert.mockClear();
	fakeDb.update.mockClear();
}

const OSTEOPATHY_SERVICE_ROW = {
	id: "service-osteo",
	name: "Osteopathy",
	slug: "osteopathy",
	organizationId: "org-1",
	applicationReviewMode: "auto_approve" as const,
};

const PHOTOGRAPHY_SERVICE_ROW = {
	id: "service-photo",
	name: "Photography",
	slug: "photography",
	organizationId: "org-2",
	applicationReviewMode: "manual" as const,
};

describe("submitOnboardingApplication", () => {
	it("auto_approve Service: approves immediately and creates the provider row", async () => {
		resetFakeDb();
		fakeDb.query.serviceTable.findFirst.mockResolvedValue(OSTEOPATHY_SERVICE_ROW);

		const { submitOnboardingApplication } = await import("./onboarding.server");
		const result = await submitOnboardingApplication(new Headers(), basePayload() as any);

		expect(result.application.status).toBe("approved");

		const providerInsertCall = fakeDb.insert.mock.calls.find(([table]: [any]) => table === serviceProviderTable);
		expect(providerInsertCall).toBeTruthy();
	});

	it("manual Service: lands as pending and does not create a provider row", async () => {
		resetFakeDb();
		fakeDb.query.serviceTable.findFirst.mockResolvedValue(PHOTOGRAPHY_SERVICE_ROW);

		const { submitOnboardingApplication } = await import("./onboarding.server");
		const result = await submitOnboardingApplication(
			new Headers(),
			basePayload({ service: "photography" }) as any,
		);

		expect(result.application.status).toBe("pending");

		// No serviceProviderTable insert should have happened for a manual Service.
		const insertedProvider = fakeDb.insert.mock.calls.some(([table]: [any]) => table === serviceProviderTable);
		expect(insertedProvider).toBe(false);
	});

	it("uses Service-scoped wording for a duplicate application", async () => {
		resetFakeDb();
		fakeDb.query.serviceTable.findFirst.mockResolvedValue(PHOTOGRAPHY_SERVICE_ROW);
		fakeDb.query.userApplicationTable.findFirst.mockResolvedValue({ id: "existing-app" });

		const { submitOnboardingApplication } = await import("./onboarding.server");

		await expect(
			submitOnboardingApplication(new Headers(), basePayload({ service: "photography" }) as any),
		).rejects.toThrow("You have already completed onboarding for Photography.");
	});

	it("uses Service-scoped wording for an existing provider profile", async () => {
		resetFakeDb();
		fakeDb.query.serviceTable.findFirst.mockResolvedValue(PHOTOGRAPHY_SERVICE_ROW);
		fakeDb.query.serviceProviderTable.findFirst.mockResolvedValue({ id: "existing-provider" });

		const { submitOnboardingApplication } = await import("./onboarding.server");

		await expect(
			submitOnboardingApplication(new Headers(), basePayload({ service: "photography" }) as any),
		).rejects.toThrow("You already have a Photography provider profile.");
	});

	it("a User can hold an approved profile in one Service and a pending application in another simultaneously", async () => {
		resetFakeDb();
		// Applying to Photography (manual): no existing application/provider for
		// THIS Service — even though the User already has an approved profile
		// in Osteopathy (a different serviceId), that must not block this one.
		fakeDb.query.serviceTable.findFirst.mockResolvedValue(PHOTOGRAPHY_SERVICE_ROW);
		fakeDb.query.userApplicationTable.findFirst.mockResolvedValue(undefined);
		fakeDb.query.serviceProviderTable.findFirst.mockResolvedValue(undefined);

		const { submitOnboardingApplication } = await import("./onboarding.server");
		const result = await submitOnboardingApplication(
			new Headers(),
			basePayload({ service: "photography" }) as any,
		);

		expect(result.application.status).toBe("pending");
	});
});

describe("getOnboardingPrefill", () => {
	it("prefills from an approved profile in a different Service, not the current one", async () => {
		resetFakeDb();
		fakeDb.query.serviceTable.findFirst.mockResolvedValue(PHOTOGRAPHY_SERVICE_ROW);
		fakeDb.query.serviceProviderTable.findMany.mockResolvedValue([
			{
				id: "provider-osteo",
				serviceId: "service-osteo",
				supportEmail: "clinic@example.com",
				supportPhone: "+911111111111",
				whatsappNumber: null,
				street: "1 Wellness Rd",
				city: "Pune",
				state: "MH",
				postalCode: "411001",
				country: "India",
				placeName: "Wellness Clinic",
				createdAt: new Date(),
			},
		]);

		const { getOnboardingPrefill } = await import("./onboarding.server");
		const prefill = await getOnboardingPrefill(new Headers(), "photography");

		expect(prefill.supportPhone).toBe("+911111111111");
		expect(prefill.placeName).toBe("Wellness Clinic");
		expect(prefill.address?.city).toBe("Pune");
	});

	it("returns nulls (no prefill) when the User isn't signed in", async () => {
		resetFakeDb();
		sessionMock.mockResolvedValueOnce(null as any);

		const { getOnboardingPrefill } = await import("./onboarding.server");
		const prefill = await getOnboardingPrefill(new Headers(), "photography");

		expect(prefill.fullName).toBeNull();
		expect(prefill.address).toBeNull();
	});

	it("does not prefill from a profile already in the same Service being applied to", async () => {
		resetFakeDb();
		fakeDb.query.serviceTable.findFirst.mockResolvedValue(PHOTOGRAPHY_SERVICE_ROW);
		fakeDb.query.serviceProviderTable.findMany.mockResolvedValue([
			{
				id: "provider-photo",
				serviceId: "service-photo",
				supportEmail: "photo@example.com",
				supportPhone: "+922222222222",
				whatsappNumber: null,
				street: "2 Studio Ln",
				city: "Mumbai",
				state: "MH",
				postalCode: "400001",
				country: "India",
				placeName: "Photo Studio",
				createdAt: new Date(),
			},
		]);

		const { getOnboardingPrefill } = await import("./onboarding.server");
		const prefill = await getOnboardingPrefill(new Headers(), "photography");

		expect(prefill.address).toBeNull();
	});
});
