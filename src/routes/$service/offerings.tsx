import { createFileRoute } from "@tanstack/react-router";
import { OfferingsPage } from "#/features/provider-app/offerings";
import { offeringsQueryOptions, preloadProviderQuery } from "#/features/provider-app/query-options";

export const Route = createFileRoute("/$service/offerings")({
	component: OfferingsPage,
	loader: ({ context, params }) => preloadProviderQuery(context.queryClient, offeringsQueryOptions(params.service)),
});
