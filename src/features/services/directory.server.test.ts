import { describe, expect, it, vi } from "vitest";
import { extractSqlParamValues } from "#/test-support/extract-sql-params";

const { fakeDb, capturedConditions } = vi.hoisted(() => {
	const capturedConditions: unknown[] = [];

	const query = (rows: unknown[]) => {
		const chain = {
			from: () => chain,
			where: (condition: unknown) => {
				capturedConditions.push(condition);
				return chain;
			},
			orderBy: () => chain,
			limit: () => chain,
			then: (resolve: (value: unknown[]) => unknown) => resolve(rows),
		};
		return chain;
	};

	return {
		capturedConditions,
		fakeDb: {
			select: () =>
				query([
					{ id: "svc-active", name: "Osteopathy", slug: "osteopathy", description: "Movement-first care.", status: "active" },
				]),
		},
	};
});

vi.mock("#/db", () => ({ db: fakeDb }));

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
