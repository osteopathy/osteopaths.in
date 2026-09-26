import { describe, expect, it, vi } from "vitest";
import { extractSqlParamValues } from "#/test-support/extract-sql-params";

const { fakeDb, capturedConditions, capturedLimits, capturedOffsets, queueRows, resetQueue } = vi.hoisted(() => {
	const DEFAULT_SERVICE_ROWS = [
		{ id: "svc-active", name: "Osteopathy", slug: "osteopathy", description: "Movement-first care.", status: "active" },
	];
	const capturedConditions: unknown[] = [];
	const capturedLimits: number[] = [];
	const capturedOffsets: number[] = [];
	let rowsQueue: unknown[][] = [];

	const queueRows = (rows: unknown[]) => {
		rowsQueue.push(rows);
	};
	const resetQueue = () => {
		rowsQueue = [];
	};

	const query = (defaultRows: unknown[]) => {
		const rows = rowsQueue.length > 0 ? rowsQueue.shift()! : defaultRows;
		const chain = {
			from: () => chain,
			innerJoin: () => chain,
			where: (condition: unknown) => {
				capturedConditions.push(condition);
				return chain;
			},
			orderBy: () => chain,
			limit: (n: number) => {
				capturedLimits.push(n);
				return chain;
			},
			offset: (n: number) => {
				capturedOffsets.push(n);
				return chain;
			},
			then: (resolve: (value: unknown[]) => unknown) => resolve(rows),
		};
		return chain;
	};

	return {
		capturedConditions,
		capturedLimits,
		capturedOffsets,
		queueRows,
		resetQueue,
		fakeDb: {
			select: () => query(DEFAULT_SERVICE_ROWS),
		},
	};
});

vi.mock("#/db", () => ({ db: fakeDb }));

/**
 * Recursively checks a drizzle `SQL`/condition tree's `queryChunks` for a
 * raw literal value (used for `like()` pattern values, which — unlike
 * `eq()`/`inArray()` — aren't wrapped in a bound `Param` when built outside
 * a real dialect, so `extractSqlParamValues` can't see them). Guards
 * against the tree's circular `table` back-references that a plain
 * `JSON.stringify` trips over.
 */
function containsSqlValue(node: unknown, target: string, seen = new Set<unknown>()): boolean {
	if (node == null || typeof node !== "object") return node === target;
	if (seen.has(node)) return false;
	seen.add(node);

	if (Array.isArray(node)) {
		return node.some((child) => containsSqlValue(child, target, seen));
	}
	if ("queryChunks" in node) {
		return (node as { queryChunks: unknown[] }).queryChunks.some((child) => containsSqlValue(child, target, seen));
	}
	if ("value" in node) {
		return containsSqlValue((node as { value: unknown }).value, target, seen);
	}
	return false;
}

describe("getVisibleServices", () => {
	it("filters to active/retired Services only", async () => {
		const { getVisibleServices } = await import("./directory.server");
		capturedConditions.length = 0;
		await getVisibleServices();
		const params = extractSqlParamValues(capturedConditions.at(-1));
		expect(params).toEqual(expect.arrayContaining(["active", "retired"]));
	});
});

describe("getVisibleServiceBySlug", () => {
	it("scopes to the requested slug in addition to the status filter", async () => {
		const { getVisibleServiceBySlug } = await import("./directory.server");
		capturedConditions.length = 0;
		await getVisibleServiceBySlug("osteopathy");
		const params = extractSqlParamValues(capturedConditions.at(-1));
		expect(params).toEqual(expect.arrayContaining(["osteopathy", "active", "retired"]));
	});
});

describe("getVisibleServicesWithProviderPreviews", () => {
	it("filters provider previews to status active / visibility public", async () => {
		const { getVisibleServicesWithProviderPreviews } = await import("./directory.server");
		capturedConditions.length = 0;
		resetQueue();
		queueRows([{ id: "svc-active", name: "Osteopathy", slug: "osteopathy", description: "Movement-first care.", status: "active" }]);
		queueRows([
			{ id: "prov-1", username: "dr-ananya", placeName: "Ananya Clinic", city: "Bengaluru", state: "Karnataka", profilePhotoUrl: null },
		]);

		await getVisibleServicesWithProviderPreviews();

		const providerConditionParams = extractSqlParamValues(capturedConditions.at(-1));
		expect(providerConditionParams).toEqual(expect.arrayContaining(["active", "public"]));
	});

	it("caps provider previews at the given per-Service limit", async () => {
		const { getVisibleServicesWithProviderPreviews } = await import("./directory.server");
		capturedLimits.length = 0;
		resetQueue();
		queueRows([{ id: "svc-active", name: "Osteopathy", slug: "osteopathy", description: "Movement-first care.", status: "active" }]);
		queueRows([]);

		await getVisibleServicesWithProviderPreviews(3);

		expect(capturedLimits.at(-1)).toBe(3);
	});

	it("still returns a Service with an empty providerPreviews array when it has zero visible providers", async () => {
		const { getVisibleServicesWithProviderPreviews } = await import("./directory.server");
		resetQueue();
		queueRows([{ id: "svc-active", name: "Photography", slug: "photography", description: "Photographers and studios.", status: "active" }]);
		queueRows([]);

		const result = await getVisibleServicesWithProviderPreviews();

		expect(result).toHaveLength(1);
		expect(result[0]?.providerPreviews).toEqual([]);
	});

	it("returns an empty array when there are no visible Services at all", async () => {
		const { getVisibleServicesWithProviderPreviews } = await import("./directory.server");
		resetQueue();
		queueRows([]);

		const result = await getVisibleServicesWithProviderPreviews();

		expect(result).toEqual([]);
	});
});

describe("searchAllVisibleProviders", () => {
	it("matches providers by q across every visible Service (not scoped to one)", async () => {
		const { searchAllVisibleProviders } = await import("./directory.server");
		capturedConditions.length = 0;
		resetQueue();
		queueRows([{ count: 1 }]);
		queueRows([
			{
				id: "prov-1",
				username: "dr-ananya",
				placeName: "Ananya Clinic",
				city: "Bengaluru",
				state: "Karnataka",
				profilePhotoUrl: null,
				serviceSlug: "osteopathy",
				serviceName: "Osteopathy",
			},
		]);

		const result = await searchAllVisibleProviders({ q: "Ananya" });

		expect(result.providers).toHaveLength(1);
		expect(result.providers[0]?.serviceSlug).toBe("osteopathy");

		// `like()`'s pattern value isn't captured as a bound `Param` by
		// `extractSqlParamValues` when built outside a real dialect (the
		// same is true of `getOsteopathDirectory`'s own `q` condition), so
		// assert the `%Ananya%` pattern reached the query tree by
		// serializing it instead.
		const providerConditionParams = extractSqlParamValues(capturedConditions.at(-1));
		expect(providerConditionParams).toEqual(expect.arrayContaining(["active", "public"]));
		expect(containsSqlValue(capturedConditions.at(-1), "%Ananya%")).toBe(true);
	});

	it("filters to provider status active / visibility public and Service status active/retired", async () => {
		const { searchAllVisibleProviders } = await import("./directory.server");
		capturedConditions.length = 0;
		resetQueue();
		queueRows([{ count: 0 }]);
		queueRows([]);

		await searchAllVisibleProviders({});

		const providerConditionParams = extractSqlParamValues(capturedConditions.at(-1));
		expect(providerConditionParams).toEqual(expect.arrayContaining(["active", "public", "active", "retired"]));
	});

	it("narrows by country, state and city when given, and ignores blank ones", async () => {
		const { searchAllVisibleProviders } = await import("./directory.server");
		capturedConditions.length = 0;
		resetQueue();
		queueRows([{ count: 0 }]);
		queueRows([]);

		await searchAllVisibleProviders({ country: "India", state: "Maharashtra", city: "Pune" });

		expect(extractSqlParamValues(capturedConditions.at(-1))).toEqual(
			expect.arrayContaining(["India", "Maharashtra", "Pune"]),
		);

		capturedConditions.length = 0;
		resetQueue();
		queueRows([{ count: 0 }]);
		queueRows([]);

		await searchAllVisibleProviders({ country: "  ", state: "", city: undefined });

		const blankParams = extractSqlParamValues(capturedConditions.at(-1));
		expect(blankParams).not.toContain("India");
		expect(blankParams).not.toContain("");
	});

	it("returns a paginated shape (page, pageSize, total, totalPages)", async () => {
		const { searchAllVisibleProviders } = await import("./directory.server");
		resetQueue();
		queueRows([{ count: 30 }]);
		queueRows(
			Array.from({ length: 24 }, (_, i) => ({
				id: `prov-${i}`,
				username: `provider-${i}`,
				placeName: null,
				city: "Pune",
				state: "Maharashtra",
				profilePhotoUrl: null,
				serviceSlug: "osteopathy",
				serviceName: "Osteopathy",
			})),
		);

		capturedOffsets.length = 0;
		const result = await searchAllVisibleProviders({ page: 1, pageSize: 24 });

		expect(result).toMatchObject({ page: 1, pageSize: 24, total: 30, totalPages: 2 });
		expect(result.providers).toHaveLength(24);
		expect(capturedOffsets.at(-1)).toBe(0);
	});

	it("excludes providers belonging to a deactivated Service", async () => {
		// A `deactivated` Service is excluded up front by the
		// `inArray(serviceTable.status, HUB_VISIBLE_SERVICE_STATUSES)` join
		// condition — the fake db can't simulate the join filtering itself
		// (it always returns whatever rows are queued), so this asserts the
		// condition passed to `where` actually carries the active/retired
		// gate that would exclude it, mirroring the per-Service directory
		// test's own approach for the same guarantee.
		const { searchAllVisibleProviders } = await import("./directory.server");
		capturedConditions.length = 0;
		resetQueue();
		queueRows([{ count: 0 }]);
		queueRows([]);

		const result = await searchAllVisibleProviders({ q: "deactivated-service-provider" });

		expect(result.providers).toEqual([]);
		const providerConditionParams = extractSqlParamValues(capturedConditions.at(-1));
		expect(providerConditionParams).toEqual(expect.arrayContaining(["active", "retired"]));
	});
});
