import { createFileRoute } from "@tanstack/react-router";
import { EventsPage } from "#/features/provider-app/events";
import { eventsQueryOptions, preloadProviderQuery } from "#/features/provider-app/query-options";

export const Route = createFileRoute("/$service/events")({
	component: EventsPage,
	loader: ({ context, params }) => preloadProviderQuery(context.queryClient, eventsQueryOptions(params.service)),
});
