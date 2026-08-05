import type { QueryClient } from "@tanstack/react-query";
import type { AnyRouter } from "@tanstack/react-router";

const routeStarts = new WeakMap<object, number>();
const instrumentedRouters = new WeakSet<object>();
const instrumentedQueryClients = new WeakSet<object>();
const visibleLoadingStates = new Map<string, boolean>();
const queryFetches = new WeakMap<object, { startedAt: number; cacheHit: boolean }>();

function canMeasure() {
	return typeof window !== "undefined" && import.meta.env.DEV;
}

function record(name: string, details: Record<string, unknown> = {}) {
	if (!canMeasure()) return;
	const timestamp = performance.now();
	performance.mark(`provider-app:${name}`);
	console.debug(`[provider-app] ${name}`, { ...details, timestamp });
}

export function instrumentRouter(router: AnyRouter) {
	if (!canMeasure() || instrumentedRouters.has(router)) return;
	instrumentedRouters.add(router);

	router.subscribe("onBeforeNavigate", ({ fromLocation, toLocation }) => {
		routeStarts.set(router, performance.now());
		record("route:start", {
			from: fromLocation?.pathname,
			to: toLocation.pathname,
		});
	});
	router.subscribe("onRendered", ({ toLocation }) => {
		const startedAt = routeStarts.get(router);
		record("route:rendered", {
			to: toLocation.pathname,
			durationMs: startedAt === undefined ? undefined : Math.round(performance.now() - startedAt),
		});
	});
}

export function instrumentQueryClient(queryClient: QueryClient) {
	if (!canMeasure() || instrumentedQueryClients.has(queryClient)) return;
	instrumentedQueryClients.add(queryClient);

	queryClient.getQueryCache().subscribe((event) => {
		if (event.type !== "updated") return;
		const query = event.query;
		const key = query.queryKey;
		if (key[0] !== "provider-app") return;
		const queryName = key.map(String).join("/");
		const fetching = query.state.fetchStatus === "fetching";
		const previous = queryFetches.get(query);

		if (fetching && !previous) {
			const cacheHit = query.state.dataUpdatedAt > 0;
			queryFetches.set(query, { startedAt: performance.now(), cacheHit });
			record("query:start", { query: queryName, cacheHit });
		} else if (!fetching && previous) {
			queryFetches.delete(query);
			record("query:complete", {
				query: queryName,
				cacheHit: previous.cacheHit,
				status: query.state.status,
				durationMs: Math.round(performance.now() - previous.startedAt),
			});
		}
	});
}

export function instrumentVisibleLoading(label: string, visible: boolean, details: Record<string, unknown> = {}) {
	if (!canMeasure() || visibleLoadingStates.get(label) === visible) return;
	visibleLoadingStates.set(label, visible);
	record("loading", { label, visible, ...details });
}

export function instrumentConversationTransport(event: string, details: Record<string, unknown> = {}) {
	record(`conversation:transport:${event}`, details);
}
