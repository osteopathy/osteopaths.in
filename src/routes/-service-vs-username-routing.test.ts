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
	// `routeTree.gen.ts` pulls in effectively the whole app's route module
	// graph. Under vitest's default parallel worker pool, several test files
	// transforming modules at once can push this import well past the 5000ms
	// default hook timeout even though nothing is actually wrong — it's
	// contention, not a hang. A generous fixed timeout avoids flaking under
	// full-suite load.
}, 20_000);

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

const OSTEOPATHY_SUMMARY = {
	id: "svc-1",
	name: "Osteopathy",
	slug: "osteopathy",
	description: "Movement-first care.",
	status: "active",
};

// Pre-seeding the cache keeps the loader's `ensureQueryData` off a real
// database — these tests exercise the loader's branching, not the query's DB
// behavior (covered separately in `features/services/directory.server.test.ts`).
function seededQueryClient(slug: string, summary: unknown) {
	const queryClient = new QueryClient();
	queryClient.setQueryData(["services-hub", "visible-by-slug", slug], summary);
	return queryClient;
}

describe("/$service loader branching", () => {
	it("resolves a known Service slug into the service branch, carrying its public summary", async () => {
		const serviceSlugSet = new Set(["osteopathy", "photography"]);
		const result = await (ServiceRoute.options.loader as any)({
			context: { queryClient: seededQueryClient("osteopathy", OSTEOPATHY_SUMMARY), serviceSlugSet },
			params: { service: "osteopathy" },
			location: { pathname: "/osteopathy" },
		});
		expect(result.kind).toBe("service");
		expect(result.service).toMatchObject({ slug: "osteopathy" });
	});

	// Regression: the router caches this route's match by params, so
	// `/kaal-gyan/about` -> `/kaal-gyan` reuses the match without re-running the
	// loader. A loader that branched on the pathname left the app shell rendered
	// at the public directory URL after a client-side navigation.
	it("returns the same result for the bare root and for a nested path, so a reused match is never stale", async () => {
		const serviceSlugSet = new Set(["osteopathy"]);
		const load = (pathname: string) =>
			(ServiceRoute.options.loader as any)({
				context: { queryClient: seededQueryClient("osteopathy", OSTEOPATHY_SUMMARY), serviceSlugSet },
				params: { service: "osteopathy" },
				location: { pathname },
			});

		expect(await load("/osteopathy/dashboard")).toEqual(await load("/osteopathy"));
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
				location: { pathname: `/${username}` },
			});
			expect(result.kind).toBe("username");
		},
	);

	it("carries a null service for a draft/deactivated Service slug, so its directory shows as unavailable", async () => {
		const serviceSlugSet = new Set(["osteopathy", "nutrition"]);
		const result = await (ServiceRoute.options.loader as any)({
			context: { queryClient: seededQueryClient("nutrition", null), serviceSlugSet },
			params: { service: "nutrition" },
			location: { pathname: "/nutrition" },
		});
		expect(result.kind).toBe("service");
		expect(result.service).toBeNull();
	});
});

describe("/$service head", () => {
	const loaderData = { kind: "service" as const, service: OSTEOPATHY_SUMMARY };
	const head = (matches: Array<{ routeId: string }>) =>
		(ServiceRoute.options.head as any)({ loaderData, params: { service: "osteopathy" }, matches });

	it("sets the directory title only when /$service is the leaf match", () => {
		const result = head([{ routeId: "__root__" }, { routeId: "/$service" }]);
		expect(result.meta).toEqual(expect.arrayContaining([{ title: "Osteopathy directory | Carepath" }]));
	});

	it("leaves the head to the child route when a nested route matches", () => {
		expect(head([{ routeId: "__root__" }, { routeId: "/$service" }, { routeId: "/$service/about" }])).toEqual({});
	});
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
