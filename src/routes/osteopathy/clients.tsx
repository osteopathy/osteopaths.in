import { Outlet, createFileRoute } from "@tanstack/react-router";
import { clientsQueryOptions, preloadProviderQuery } from "#/features/provider-app/query-options";

export const Route = createFileRoute("/osteopathy/clients")({
	component: () => <Outlet />,
	loader: ({ context }) => preloadProviderQuery(context.queryClient, clientsQueryOptions({ status: "active" })),
});
