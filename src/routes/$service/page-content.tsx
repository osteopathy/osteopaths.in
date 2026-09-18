import { createFileRoute } from "@tanstack/react-router";
import { preloadProviderQuery, providerPageContentQueryOptions } from "#/features/provider-app/query-options";
import { ProviderPageContentPage } from "#/features/provider-app/page-content";

export const Route = createFileRoute("/$service/page-content")({
	component: ProviderPageContentPage,
	loader: ({ context, params }) => preloadProviderQuery(context.queryClient, providerPageContentQueryOptions(params.service)),
});
