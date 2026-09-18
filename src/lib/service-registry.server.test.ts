import { afterEach, describe, expect, it, vi } from "vitest";

const { fakeDb, findManyMock } = vi.hoisted(() => {
	const findManyMock = vi.fn(async () => [{ slug: "osteopathy" }, { slug: "photography" }]);
	return {
		findManyMock,
		fakeDb: {
			query: {
				serviceTable: {
					findMany: findManyMock,
				},
			},
		},
	};
});

vi.mock("#/db", () => ({ db: fakeDb }));

describe("listKnownServiceSlugs", () => {
	afterEach(() => {
		vi.resetModules();
		findManyMock.mockClear();
	});

	it("returns every Service slug regardless of any status", async () => {
		const { listKnownServiceSlugs } = await import("./service-registry.server");
		await expect(listKnownServiceSlugs()).resolves.toEqual(["osteopathy", "photography"]);
	});

	it("caches the result so repeated calls do not re-query the database", async () => {
		const { listKnownServiceSlugs } = await import("./service-registry.server");
		await listKnownServiceSlugs();
		await listKnownServiceSlugs();
		expect(findManyMock).toHaveBeenCalledTimes(1);
	});
});

describe("serviceSlugExists", () => {
	afterEach(() => {
		vi.resetModules();
		findManyMock.mockClear();
	});

	it("is true for a slug that exists", async () => {
		const { serviceSlugExists } = await import("./service-registry.server");
		await expect(serviceSlugExists("osteopathy")).resolves.toBe(true);
	});

	it("is false for a slug that does not exist", async () => {
		const { serviceSlugExists } = await import("./service-registry.server");
		await expect(serviceSlugExists("not-a-service")).resolves.toBe(false);
	});

	it("is false for an empty slug", async () => {
		const { serviceSlugExists } = await import("./service-registry.server");
		await expect(serviceSlugExists("")).resolves.toBe(false);
	});
});
