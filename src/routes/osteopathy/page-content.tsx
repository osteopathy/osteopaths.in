import { createFileRoute } from "@tanstack/react-router";
import { preloadProviderQuery, providerPageContentQueryOptions } from "#/features/provider-app/query-options";
import { ProviderPageContentPage } from "#/features/provider-app/page-content";

export const Route = createFileRoute("/osteopathy/page-content")({
	component: ProviderPageContentPage,
	loader: ({ context }) => preloadProviderQuery(context.queryClient, providerPageContentQueryOptions()),
});
