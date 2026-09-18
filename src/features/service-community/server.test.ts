import { describe, expect, it, vi, beforeEach } from "vitest";

process.env.DATABASE_URL ??= "http://localhost";
process.env.DATABASE_AUTH_TOKEN ??= "test";

const { fakeDb, requireProviderMock, state } = vi.hoisted(() => {
	const state = {
		selectResult: [] as unknown[],
		insertReturning: [] as unknown[],
	};

	function thenable<T>(resolvedValue: T) {
		return { then: (resolve: (value: T) => unknown) => resolve(resolvedValue) };
	}

	function makeSelectBuilder(): any {
		const builder: any = {
			from: () => builder,
			leftJoin: () => builder,
			where: () => builder,
			orderBy: () => builder,
			limit: () => builder,
			then: (resolve: (value: unknown) => unknown) => resolve(state.selectResult),
		};
		return builder;
	}

	function makeQueryTable(findFirstResult: unknown = undefined) {
		return { findFirst: vi.fn(async () => findFirstResult) };
	}

	function makeInsertMock() {
		return vi.fn((_table: unknown) => ({
			values: (_values: unknown) => ({
				onConflictDoNothing: () => ({ returning: vi.fn(async () => state.insertReturning) }),
				returning: vi.fn(async () => state.insertReturning),
				...thenable(undefined),
			}),
		}));
	}

	function makeUpdateMock() {
		return vi.fn((_table: unknown) => ({
			set: (_values: unknown) => ({ where: () => thenable(undefined) }),
		}));
	}

	const db: any = {
		query: {
			serviceTable: makeQueryTable(undefined),
			serviceCommunityMembershipTable: makeQueryTable(undefined),
			serviceCommunityMessageTable: makeQueryTable(undefined),
		},
		select: vi.fn(() => makeSelectBuilder()),
		insert: makeInsertMock(),
		update: makeUpdateMock(),
	};

	return {
		fakeDb: db,
		requireProviderMock: vi.fn(async (_headers: Headers, _serviceSlug: string) => ({ userId: "user-1", providerId: "provider-1" })),
		state,
	};
});

vi.mock("#/db", () => ({ db: fakeDb }));
vi.mock("#/features/provider-app/provider-access.server", () => ({ requireOsteopathyProvider: requireProviderMock }));

const OSTEOPATHY_SERVICE = { id: "service-osteo", slug: "osteopathy" };
const PHOTOGRAPHY_SERVICE = { id: "service-photo", slug: "photography" };

beforeEach(() => {
	fakeDb.query.serviceTable.findFirst.mockReset().mockResolvedValue(undefined);
	fakeDb.query.serviceCommunityMembershipTable.findFirst.mockReset().mockResolvedValue(undefined);
	fakeDb.query.serviceCommunityMessageTable.findFirst.mockReset().mockResolvedValue(undefined);
	fakeDb.update.mockClear();
	fakeDb.insert.mockClear();
	state.selectResult = [];
	state.insertReturning = [];
	requireProviderMock.mockClear();
	requireProviderMock.mockResolvedValue({ userId: "user-1", providerId: "provider-1" });
});

describe("getCommunityMembership", () => {
	it("reports 'left' (not a member) when no membership row exists yet", async () => {
		fakeDb.query.serviceTable.findFirst.mockResolvedValue(OSTEOPATHY_SERVICE);
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue(undefined);

		const { getCommunityMembership } = await import("./server");
		const result = await getCommunityMembership(new Headers(), "osteopathy");

		expect(result).toEqual({ status: "left", canPost: false });
	});

	it("reports canPost only when active", async () => {
		fakeDb.query.serviceTable.findFirst.mockResolvedValue(OSTEOPATHY_SERVICE);
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue({ id: "m1", status: "muted" });

		const { getCommunityMembership } = await import("./server");
		const result = await getCommunityMembership(new Headers(), "osteopathy");

		expect(result).toEqual({ status: "muted", canPost: false });
	});

	it("is independent per Service for the same userId — active in one Service doesn't leak into another", async () => {
		const { getCommunityMembership } = await import("./server");

		fakeDb.query.serviceTable.findFirst.mockResolvedValueOnce(OSTEOPATHY_SERVICE);
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValueOnce({ id: "m-osteo", status: "active" });
		const osteopathyResult = await getCommunityMembership(new Headers(), "osteopathy");

		fakeDb.query.serviceTable.findFirst.mockResolvedValueOnce(PHOTOGRAPHY_SERVICE);
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValueOnce(undefined);
		const photographyResult = await getCommunityMembership(new Headers(), "photography");

		expect(osteopathyResult).toEqual({ status: "active", canPost: true });
		expect(photographyResult).toEqual({ status: "left", canPost: false });
	});
});

describe("leaveCommunity / rejoinCommunity", () => {
	it("leave flips an active membership to 'left'", async () => {
		fakeDb.query.serviceTable.findFirst.mockResolvedValue(OSTEOPATHY_SERVICE);
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue({ id: "m1", status: "active" });

		const { leaveCommunity } = await import("./server");
		const result = await leaveCommunity(new Headers(), "osteopathy");

		expect(result).toEqual({ status: "left", canPost: false });
		expect(fakeDb.update).toHaveBeenCalled();
	});

	it("leave rejects when not currently active", async () => {
		fakeDb.query.serviceTable.findFirst.mockResolvedValue(OSTEOPATHY_SERVICE);
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue({ id: "m1", status: "muted" });

		const { leaveCommunity } = await import("./server");
		await expect(leaveCommunity(new Headers(), "osteopathy")).rejects.toThrow(
			"You can only leave the community room while you're an active member.",
		);
	});

	it("rejoin flips a 'left' membership back to active", async () => {
		fakeDb.query.serviceTable.findFirst.mockResolvedValue(OSTEOPATHY_SERVICE);
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue({ id: "m1", status: "left" });

		const { rejoinCommunity } = await import("./server");
		const result = await rejoinCommunity(new Headers(), "osteopathy");

		expect(result).toEqual({ status: "active", canPost: true });
	});

	it("rejoin rejects a muted/removed membership — only an admin can reinstate", async () => {
		fakeDb.query.serviceTable.findFirst.mockResolvedValue(OSTEOPATHY_SERVICE);
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue({ id: "m1", status: "removed" });

		const { rejoinCommunity } = await import("./server");
		await expect(rejoinCommunity(new Headers(), "osteopathy")).rejects.toThrow(
			"Only an admin can reinstate you to this community room.",
		);
	});
});

describe("sendCommunityMessage", () => {
	it("rejects a muted member", async () => {
		fakeDb.query.serviceTable.findFirst.mockResolvedValue(OSTEOPATHY_SERVICE);
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue({ id: "m1", status: "muted" });

		const { sendCommunityMessage } = await import("./server");
		await expect(sendCommunityMessage(new Headers(), "osteopathy", { body: "hi" })).rejects.toThrow(
			"You have been muted in this community room and can't post.",
		);
	});

	it("rejects a non-member (left/removed/no row)", async () => {
		fakeDb.query.serviceTable.findFirst.mockResolvedValue(OSTEOPATHY_SERVICE);
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue(undefined);

		const { sendCommunityMessage } = await import("./server");
		await expect(sendCommunityMessage(new Headers(), "osteopathy", { body: "hi" })).rejects.toThrow(
			"You are not an active member of this Service's community room.",
		);
	});

	it("posts successfully for an active member", async () => {
		fakeDb.query.serviceTable.findFirst.mockResolvedValue(OSTEOPATHY_SERVICE);
		fakeDb.query.serviceCommunityMembershipTable.findFirst.mockResolvedValue({ id: "m1", status: "active" });
		state.insertReturning = [{ id: "message-1" }];
		state.selectResult = [{ id: "message-1", serviceId: "service-osteo", senderId: "user-1", senderName: "Jane", body: "hi", clientMessageId: null, createdAt: new Date() }];

		const { sendCommunityMessage } = await import("./server");
		const result = await sendCommunityMessage(new Headers(), "osteopathy", { body: "hi" });

		expect(result.id).toBe("message-1");
		expect(result.body).toBe("hi");
	});
});
