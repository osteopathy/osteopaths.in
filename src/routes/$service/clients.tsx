import { Outlet, createFileRoute } from "@tanstack/react-router";
import { clientsQueryOptions, preloadProviderQuery } from "#/features/provider-app/query-options";

export const Route = createFileRoute("/$service/clients")({
	component: () => <Outlet />,
	loader: ({ context, params }) => preloadProviderQuery(context.queryClient, clientsQueryOptions(params.service, { status: "active" })),
});
