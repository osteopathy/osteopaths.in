import { createFileRoute } from "@tanstack/react-router";
import { OfferingsPage } from "#/features/provider-app/offerings";
import { offeringsQueryOptions, preloadProviderQuery } from "#/features/provider-app/query-options";

export const Route = createFileRoute("/osteopathy/offerings")({
	component: OfferingsPage,
	loader: ({ context }) => preloadProviderQuery(context.queryClient, offeringsQueryOptions()),
});
