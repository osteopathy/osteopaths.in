import { createServerFn } from "@tanstack/react-start";
import { getVisibleServiceBySlug, getVisibleServices } from "./directory.server";
import type { PublicServiceSummary } from "./directory.server";

export const listVisibleServicesFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<PublicServiceSummary[]> => getVisibleServices(),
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
