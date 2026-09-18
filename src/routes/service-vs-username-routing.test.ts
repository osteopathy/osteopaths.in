import { describe, expect, it, beforeAll } from "vitest";

process.env.DATABASE_URL ??= "http://localhost";
process.env.DATABASE_AUTH_TOKEN ??= "test";

import { QueryClient } from "@tanstack/react-query";

/**
 * Regression coverage for the `/$service` vs `/$username` collision: before
 * the fix, `/osteopathy` (a Service) and `/$username` were both top-level
 * dynamic siblings, and TanStack Router's stable-sort tie-break made
 * `/$service` win structurally for every path — the public username-profile
 * page was unreachable for any input. The fix consolidates both into the
 * single registered `/$service` route, which now branches at runtime using
 * the Service slug set loaded once by the root route.
 *
 * `routeTree.gen.ts` transitively imports server-only modules (db, auth)
 * that require `DATABASE_URL`/`DATABASE_AUTH_TOKEN` at import time, so it —
 * and everything that depends on it — must be loaded dynamically, after the
 * env stubs above are in place (static imports are hoisted above any
 * top-level statement in ESM).
 */
let createRouter: typeof import("@tanstack/react-router").createRouter;
let createMemoryHistory: typeof import("@tanstack/react-router").createMemoryHistory;
let routeTree: typeof import("#/routeTree.gen").routeTree;
let ServiceRoute: typeof import("./$service").Route;
let ServiceArticlesRoute: typeof import("./$service/articles").Route;

beforeAll(async () => {
	({ createRouter, createMemoryHistory } = await import("@tanstack/react-router"));
	({ routeTree } = await import("#/routeTree.gen"));
	({ Route: ServiceRoute } = await import("./$service"));
	({ Route: ServiceArticlesRoute } = await import("./$service/articles"));
});

function buildRouter(initialPath: string) {
	return createRouter({
		routeTree,
		context: { queryClient: new QueryClient() },
		history: createMemoryHistory({ initialEntries: [initialPath] }),
	});
}

describe("/$service structural routing", () => {
	it("is the only top-level dynamic route matched for any single-segment path", () => {
		for (const path of ["/osteopathy", "/johndoe", "/photography", "/some-random-provider-username"]) {
			const router = buildRouter(path);
			const matches = router.matchRoutes(path, undefined);
			const ids = matches.map((match) => match.routeId);
			expect(ids).toEqual(["__root__", "/$service"]);
		}
	});

	it("no longer registers a separate /$username route", () => {
		const router = buildRouter("/osteopathy");
		expect((router.routesById as unknown as Record<string, unknown>)["/$username"]).toBeUndefined();
	});
});

describe("/$service loader branching", () => {
	it("resolves a known Service slug into the provider-app branch", async () => {
		const serviceSlugSet = new Set(["osteopathy", "photography"]);
		const queryClient = new QueryClient();
		const result = await (ServiceRoute.options.loader as any)({
			context: { queryClient, serviceSlugSet },
			params: { service: "osteopathy" },
		});
		expect(result.kind).toBe("service");
	});

	it.each(["johndoe", "some-random-provider-username", "photography-studio"])(
		"resolves a non-Service slug %s into the username-profile branch",
		async (username) => {
			const serviceSlugSet = new Set(["osteopathy", "photography"]);
			const queryClient = new QueryClient();
			queryClient.setQueryData(["osteopaths", "profile", username], null);
			const result = await (ServiceRoute.options.loader as any)({
				context: { queryClient, serviceSlugSet },
				params: { service: username },
			});
			expect(result.kind).toBe("username");
		},
	);
});

describe("/$service/articles loader branching (the one colliding sub-path)", () => {
	it("preloads the provider article list for a known Service slug", async () => {
		const serviceSlugSet = new Set(["osteopathy"]);
		const queryClient = new QueryClient();
		queryClient.setQueryData(["provider-app", "articles"], []);
		const result = await (ServiceArticlesRoute.options.loader as any)({
			context: { queryClient, serviceSlugSet },
			params: { service: "osteopathy" },
		});
		expect(result.kind).toBe("service");
	});

	it("resolves the public article list for a non-Service username", async () => {
		const serviceSlugSet = new Set(["osteopathy"]);
		const queryClient = new QueryClient();
		queryClient.setQueryData(["osteopaths", "articles", "johndoe", null], null);
		const result = await (ServiceArticlesRoute.options.loader as any)({
			context: { queryClient, serviceSlugSet },
			params: { service: "johndoe" },
		});
		expect(result.kind).toBe("username");
	});
});
