import { createServerFn } from "@tanstack/react-start";
import {
	getVisibleServiceBySlug,
	getVisibleServices,
	getVisibleServicesWithProviderPreviews,
	searchAllVisibleProviders,
} from "./directory.server";
import type {
	AllProvidersSearchFilters,
	CrossServiceProviderSearchResponse,
	PublicServiceSummary,
	PublicServiceSummaryWithProviderPreviews,
} from "./directory.server";

export const listVisibleServicesFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<PublicServiceSummary[]> => getVisibleServices(),
);

export const listVisibleServicesWithProviderPreviewsFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<PublicServiceSummaryWithProviderPreviews[]> => getVisibleServicesWithProviderPreviews(),
);

export const getVisibleServiceBySlugFn = createServerFn({ method: "GET" })
	.validator((data: { slug: string }) => {
		if (!data?.slug?.trim()) {
			throw new Error("Service slug is required");
		}

		return { slug: data.slug.trim() };
	})
	.handler(async ({ data }): Promise<PublicServiceSummary | null> => {
		return getVisibleServiceBySlug(data.slug);
	});

export const searchAllVisibleProvidersFn = createServerFn({ method: "GET" })
	.validator((data?: AllProvidersSearchFilters) => data ?? {})
	.handler(async ({ data }): Promise<CrossServiceProviderSearchResponse> => {
		return searchAllVisibleProviders(data);
	});
