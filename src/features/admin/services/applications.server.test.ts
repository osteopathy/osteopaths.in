import { describe, expect, it, vi } from "vitest";
import { serviceProviderTable, userApplicationTable } from "#/db/schema";

process.env.DATABASE_URL ??= "http://localhost";
process.env.DATABASE_AUTH_TOKEN ??= "test";

const { fakeDb, sessionMock } = vi.hoisted(() => {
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
		return vi.fn((table: unknown) => ({
			set: (values: unknown) => ({
				where: () => ({
					...thenable(undefined),
					returning: vi.fn(async () => [{ id: "app-1", table, ...(values && typeof values === "object" ? values : {}) }]),
				}),
			}),
		}));
	}

	const db: any = {
		query: {
			userApplicationTable: makeQueryTable(undefined),
			serviceTable: makeQueryTable(undefined),
			serviceProviderTable: makeQueryTable(undefined),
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
		sessionMock: vi.fn(async () => ({ user: { id: "admin-1", email: "admin@example.com" } })),
	};
});

vi.mock("#/db", () => ({ db: fakeDb }));
vi.mock("#/lib/auth", () => ({ auth: { api: { getSession: sessionMock } } }));
vi.mock("../access.server", () => ({
	requireAdmin: async () => {
		const session = await sessionMock();
		if (!session?.user) throw new Error("You must be signed in to access the admin area.");
		return session.user;
	},
}));

function resetFakeDb() {
	fakeDb.query.userApplicationTable.findFirst.mockReset().mockResolvedValue(undefined);
	fakeDb.query.serviceTable.findFirst.mockReset().mockResolvedValue(undefined);
	fakeDb.query.serviceProviderTable.findFirst.mockReset().mockResolvedValue(undefined);
	fakeDb.query.organizationTeamTable.findFirst.mockReset().mockResolvedValue({ id: "team-1" });
	fakeDb.query.organizationMemberTable.findFirst.mockReset().mockResolvedValue(undefined);
	fakeDb.query.organizationTeamMemberTable.findFirst.mockReset().mockResolvedValue(undefined);
	fakeDb.insert.mockClear();
	fakeDb.update.mockClear();
	sessionMock.mockClear();
	sessionMock.mockResolvedValue({ user: { id: "admin-1", email: "admin@example.com" } });
}

const PENDING_APPLICATION = {
	id: "app-1",
	userId: "user-1",
	serviceId: "service-photo",
	username: "jane-doe",
	description: "bio",
	clinicName: "Studio",
	clinicStreet: "1 Studio Ln",
	clinicCity: "Mumbai",
	clinicState: "MH",
	clinicPostalCode: "400001",
	clinicCountry: "India",
	supportPhone: "+920000000000",
	phone: "+920000000000",
	whatsappNumber: null,
	supportEmail: "studio@example.com",
	email: "studio@example.com",
	yearsOfExperience: 5,
	bookingLink: null,
	googleMapLink: null,
	timezone: "Asia/Kolkata",
	bufferBeforeMinutes: 0,
	bufferAfterMinutes: 0,
	weeklyAvailability: { monday: [{ startTime: "09:00", endTime: "17:00" }] },
	socialLinks: [],
	testimonials: [],
	videoTestimonials: [],
	credentials: [],
	servicesOffered: [],
	providerProfileDraft: {
		careerStatus: "solo_practice",
		professionalRole: "practicing_osteopath",
		primarySpecialization: "Portraits",
		patientGroups: [],
		profilePhotoUrl: "https://files.example.com/photo.png",
	},
	status: "pending" as const,
};

describe("approveApplication", () => {
	it("creates the provider row and marks the application approved", async () => {
		resetFakeDb();
		fakeDb.query.userApplicationTable.findFirst.mockResolvedValue(PENDING_APPLICATION);
		fakeDb.query.serviceTable.findFirst.mockResolvedValue({ id: "service-photo", name: "Photography", organizationId: "org-2" });

		const { approveApplication } = await import("./applications.server");
		await approveApplication(new Headers(), { applicationId: "app-1" });

		const providerInsertCall = fakeDb.insert.mock.calls.find(([table]: [any]) => table === serviceProviderTable);
		expect(providerInsertCall).toBeTruthy();

		const applicationUpdateCall = fakeDb.update.mock.calls.find(([table]: [any]) => table === userApplicationTable);
		expect(applicationUpdateCall).toBeTruthy();
	});

	it("refuses to approve a User who already has a provider profile in this Service", async () => {
		resetFakeDb();
		fakeDb.query.userApplicationTable.findFirst.mockResolvedValue(PENDING_APPLICATION);
		fakeDb.query.serviceTable.findFirst.mockResolvedValue({ id: "service-photo", name: "Photography", organizationId: "org-2" });
		fakeDb.query.serviceProviderTable.findFirst.mockResolvedValue({ id: "existing-provider" });

		const { approveApplication } = await import("./applications.server");

		await expect(approveApplication(new Headers(), { applicationId: "app-1" })).rejects.toThrow(
			"already has a Photography provider profile",
		);
	});

	it("refuses to approve an application that isn't pending or under review", async () => {
		resetFakeDb();
		fakeDb.query.userApplicationTable.findFirst.mockResolvedValue({ ...PENDING_APPLICATION, status: "approved" });

		const { approveApplication } = await import("./applications.server");

		await expect(approveApplication(new Headers(), { applicationId: "app-1" })).rejects.toThrow(
			"already approved",
		);
	});
});

describe("rejectApplication", () => {
	it("sets the application status to rejected without creating a provider row", async () => {
		resetFakeDb();
		fakeDb.query.userApplicationTable.findFirst.mockResolvedValue(PENDING_APPLICATION);

		const { rejectApplication } = await import("./applications.server");
		await rejectApplication(new Headers(), { applicationId: "app-1", reviewNotes: "Not enough evidence." });

		const providerInsertCall = fakeDb.insert.mock.calls.find(([table]: [any]) => table === serviceProviderTable);
		expect(providerInsertCall).toBeFalsy();

		const applicationUpdateCall = fakeDb.update.mock.calls.find(([table]: [any]) => table === userApplicationTable);
		expect(applicationUpdateCall).toBeTruthy();
	});
});
