import { queryOptions } from "@tanstack/react-query";
import {
	getVisibleServiceBySlugFn,
	listVisibleServicesFn,
	listVisibleServicesWithProviderPreviewsFn,
	searchAllVisibleProvidersFn,
} from "./directory.functions";
import type {
	AllProvidersSearchFilters,
	CrossServiceProviderSearchResponse,
	PublicServiceSummary,
	PublicServiceSummaryWithProviderPreviews,
} from "./directory.server";

export function visibleServicesQueryOptions() {
	return queryOptions<PublicServiceSummary[]>({
		queryKey: ["services-hub", "visible"] as const,
		queryFn: () => listVisibleServicesFn(),
		staleTime: 60_000,
	});
}

export function visibleServicesWithProviderPreviewsQueryOptions() {
	return queryOptions<PublicServiceSummaryWithProviderPreviews[]>({
		queryKey: ["services-hub", "visible-with-provider-previews"] as const,
		queryFn: () => listVisibleServicesWithProviderPreviewsFn(),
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

/**
 * The hub's cross-Service provider search/browse — same query for the
 * global search box (`filters.q` set) and the "browse all providers" merged
 * grid (`filters.q` empty). Keyed on the filters so a search and the default
 * browse view cache independently.
 */
export function allProvidersSearchQueryOptions(filters: AllProvidersSearchFilters = {}) {
	return queryOptions<CrossServiceProviderSearchResponse>({
		queryKey: ["services-hub", "all-providers", filters] as const,
		queryFn: () => searchAllVisibleProvidersFn({ data: filters }),
		staleTime: 30_000,
	});
}
