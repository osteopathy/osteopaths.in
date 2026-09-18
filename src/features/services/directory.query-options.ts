import { queryOptions } from "@tanstack/react-query";
import { getVisibleServiceBySlugFn, listVisibleServicesFn } from "./directory.functions";
import type { PublicServiceSummary } from "./directory.server";

export function visibleServicesQueryOptions() {
	return queryOptions<PublicServiceSummary[]>({
		queryKey: ["services-hub", "visible"] as const,
		queryFn: () => listVisibleServicesFn(),
		staleTime: 60_000,
	});
}

export function visibleServiceBySlugQueryOptions(slug: string) {
	return queryOptions<PublicServiceSummary | null>({
		queryKey: ["services-hub", "visible-by-slug", slug] as const,
		queryFn: () => getVisibleServiceBySlugFn({ data: { slug } }),
		staleTime: 60_000,
	});
}
