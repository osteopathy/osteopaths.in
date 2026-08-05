import { createFileRoute } from "@tanstack/react-router";
import { ClientsPage } from "#/features/provider-app/clients";
import { clientsQueryOptions, preloadProviderQuery } from "#/features/provider-app/query-options";

export const Route = createFileRoute("/osteopathy/clients")({
	component: ClientsPage,
	loader: ({ context }) => preloadProviderQuery(context.queryClient, clientsQueryOptions({ status: "active" })),
});
