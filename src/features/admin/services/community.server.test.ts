import { describe, expect, it, vi } from "vitest";
import { serviceAuditLogTable, serviceCommunityMembershipTable, serviceCommunityMessageTable } from "#/db/schema";

process.env.DATABASE_URL ??= "http://localhost";
process.env.DATABASE_AUTH_TOKEN ??= "test";
process.env.PARTYKIT_INTERNAL_SECRET = "test-internal-secret";
process.env.VITE_PARTYKIT_HOST = "party.example.test";

const { fakeDb, sessionMock } = vi.hoisted(() => {
	function makeQueryTable(findFirstResult: unknown = undefined) {
		return { findFirst: vi.fn(async () => findFirstResult) };
	}

	function thenable<T>(resolvedValue: T) {
		return { then: (resolve: (value: T) => unknown) => resolve(resolvedValue) };
	}

	function makeInsertMock() {
		return vi.fn((_table: unknown) => ({
			values: (values: unknown) => ({
				...thenable(undefined),
				returning: vi.fn(async () => [{ id: "audit-1", ...(values && typeof values === "object" ? values : {}) }]),
			}),
		}));
	}

	function makeUpdateMock() {
		return vi.fn((_table: unknown) => ({
			set: (values: unknown) => ({
				where: () => ({
					...thenable(undefined),
					returning: vi.fn(async () => [{ id: "updated-1", ...(values && typeof values === "object" ? values : {}) }]),
				}),
			}),
		}));
	}

	const db: any = {
		query: {
			serviceCommunityMembershipTable: makeQueryTable(undefined),
			serviceCommunityMessageTable: makeQueryTable(undefined),
			serviceTable: makeQueryTable({ slug: "osteopathy" }),
		},
		insert: makeInsertMock(),
		update: makeUpdateMock(),
		select: vi.fn(() => ({ from: () => ({ leftJoin: () => ({ leftJoin: () => ({ where: () => ({ orderBy: () => [] }) }), where: () => ({ orderBy: () => ({ limit: () => [] }) }) }) }) })),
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
	fakeDb.query.serviceCommunityMembershipTable.findFirst.mockReset().mockResolvedValue(undefined);
	fakeDb.query.serviceCommunityMessageTable.findFirst.mockReset().mockResolvedValue(undefined);
	fakeDb.query.serviceTable.findFirst.mockReset().mockResolvedValue({ slug: "osteopathy" });
	fakeDb.insert.mockClear();
	fakeDb.update.mockClear();
	sessionMock.mockClear();
	sessionMock.mockResolvedValue({ user: { id: "admin-1", email: "admin@example.com" } });
}

const ACTIVE_MEMBERSHIP = { id: "membership-1", serviceId: "service-1", userId: "provider-user-1", status: "active" as const };
const MUTED_MEMBERSHIP = { id: "membership-2", serviceId: "service-1", userId: "provider-user-2", status: "muted" as const };
const REMOVED_MEMBERSHIP = { id: "membership-3", serviceId: "service-1", userId: "provider-user-3", status: "removed" as const };

describe("muteCommunityMember", () => {
	it("mutes an active member and writes an audited transition", async () => {
		resetFakeDb();
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue(ACTIVE_MEMBERSHIP);

		const { muteCommunityMember } = await import("./community.server");
		await muteCommunityMember(new Headers(), { membershipId: "membership-1", reason: "spam" });

		const membershipUpdate = fakeDb.update.mock.calls.find(([table]: [any]) => table === serviceCommunityMembershipTable);
		expect(membershipUpdate).toBeTruthy();

		const auditInsert = fakeDb.insert.mock.calls.find(([table]: [any]) => table === serviceAuditLogTable);
		expect(auditInsert).toBeTruthy();
	});

	it("rejects muting a member who isn't currently active", async () => {
		resetFakeDb();
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue(MUTED_MEMBERSHIP);

		const { muteCommunityMember } = await import("./community.server");
		await expect(muteCommunityMember(new Headers(), { membershipId: "membership-2" })).rejects.toThrow(
			"Only an active community member can be muted.",
		);
	});
});

describe("removeCommunityMember", () => {
	it("removes an active member", async () => {
		resetFakeDb();
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue(ACTIVE_MEMBERSHIP);

		const { removeCommunityMember } = await import("./community.server");
		await removeCommunityMember(new Headers(), { membershipId: "membership-1", reason: "policy violation" });

		const auditInsert = fakeDb.insert.mock.calls.find(([table]: [any]) => table === serviceAuditLogTable);
		expect(auditInsert).toBeTruthy();
	});

	it("removes a muted member too", async () => {
		resetFakeDb();
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue(MUTED_MEMBERSHIP);

		const { removeCommunityMember } = await import("./community.server");
		await expect(removeCommunityMember(new Headers(), { membershipId: "membership-2" })).resolves.toBeTruthy();
	});

	it("rejects removing an already-removed member", async () => {
		resetFakeDb();
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue(REMOVED_MEMBERSHIP);

		const { removeCommunityMember } = await import("./community.server");
		await expect(removeCommunityMember(new Headers(), { membershipId: "membership-3" })).rejects.toThrow(
			"This provider is not currently a member of the community room.",
		);
	});
});

describe("reinstateCommunityMember", () => {
	it("reinstates a muted member back to active", async () => {
		resetFakeDb();
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue(MUTED_MEMBERSHIP);

		const { reinstateCommunityMember } = await import("./community.server");
		await expect(reinstateCommunityMember(new Headers(), { membershipId: "membership-2" })).resolves.toBeTruthy();
	});

	it("reinstates a removed member back to active", async () => {
		resetFakeDb();
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue(REMOVED_MEMBERSHIP);

		const { reinstateCommunityMember } = await import("./community.server");
		await expect(reinstateCommunityMember(new Headers(), { membershipId: "membership-3" })).resolves.toBeTruthy();
	});

	it("rejects reinstating a member who is already active", async () => {
		resetFakeDb();
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue(ACTIVE_MEMBERSHIP);

		const { reinstateCommunityMember } = await import("./community.server");
		await expect(reinstateCommunityMember(new Headers(), { membershipId: "membership-1" })).rejects.toThrow(
			"Only a muted or removed provider can be reinstated.",
		);
	});
});

describe("removeCommunityMessage", () => {
	it("soft-deletes the message and writes an audited action with the target message and sender", async () => {
		resetFakeDb();
		fakeDb.query.serviceCommunityMessageTable.findFirst.mockResolvedValue({
			id: "message-1",
			serviceId: "service-1",
			senderId: "provider-user-1",
			body: "hello",
			removedAt: null,
		});
		const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
		vi.stubGlobal("fetch", fetchMock);

		const { removeCommunityMessage } = await import("./community.server");
		await removeCommunityMessage(new Headers(), { messageId: "message-1", reason: "off-topic" });

		const messageUpdate = fakeDb.update.mock.calls.find(([table]: [any]) => table === serviceCommunityMessageTable);
		expect(messageUpdate).toBeTruthy();

		const auditInsert = fakeDb.insert.mock.calls.find(([table]: [any]) => table === serviceAuditLogTable);
		expect(auditInsert).toBeTruthy();

		vi.unstubAllGlobals();
	});

	it("notifies the live PartyKit room of the removal so already-connected clients drop it", async () => {
		resetFakeDb();
		fakeDb.query.serviceCommunityMessageTable.findFirst.mockResolvedValue({
			id: "message-1",
			serviceId: "service-1",
			senderId: "provider-user-1",
			body: "hello",
			removedAt: null,
		});
		const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
		vi.stubGlobal("fetch", fetchMock);

		const { removeCommunityMessage } = await import("./community.server");
		await removeCommunityMessage(new Headers(), { messageId: "message-1", reason: "off-topic" });

		expect(fetchMock).toHaveBeenCalledTimes(1);
		const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
		expect(url).toBe("https://party.example.test/parties/service-community/osteopathy");
		expect(init.method).toBe("POST");
		expect((init.headers as Headers).get?.("x-partykit-secret") ?? (init.headers as Record<string, string>)["x-partykit-secret"]).toBe("test-internal-secret");
		expect(JSON.parse(init.body as string)).toEqual({ type: "removed", messageId: "message-1" });

		vi.unstubAllGlobals();
	});

	it("does not let a PartyKit notification failure fail the moderation action", async () => {
		resetFakeDb();
		fakeDb.query.serviceCommunityMessageTable.findFirst.mockResolvedValue({
			id: "message-1",
			serviceId: "service-1",
			senderId: "provider-user-1",
			body: "hello",
			removedAt: null,
		});
		const fetchMock = vi.fn(async () => { throw new Error("network down"); });
		vi.stubGlobal("fetch", fetchMock);

		const { removeCommunityMessage } = await import("./community.server");
		await expect(removeCommunityMessage(new Headers(), { messageId: "message-1" })).resolves.toBeTruthy();

		vi.unstubAllGlobals();
	});

	it("rejects removing an already-removed message", async () => {
		resetFakeDb();
		fakeDb.query.serviceCommunityMessageTable.findFirst.mockResolvedValue({
			id: "message-1",
			serviceId: "service-1",
			senderId: "provider-user-1",
			body: "hello",
			removedAt: new Date(),
		});

		const { removeCommunityMessage } = await import("./community.server");
		await expect(removeCommunityMessage(new Headers(), { messageId: "message-1" })).rejects.toThrow(
			"This message has already been removed.",
		);
	});

	it("rejects removing a message that doesn't exist", async () => {
		resetFakeDb();
		fakeDb.query.serviceCommunityMessageTable.findFirst.mockResolvedValue(undefined);

		const { removeCommunityMessage } = await import("./community.server");
		await expect(removeCommunityMessage(new Headers(), { messageId: "missing" })).rejects.toThrow("Message not found.");
	});
});
