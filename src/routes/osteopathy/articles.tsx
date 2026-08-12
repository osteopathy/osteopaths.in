import { Outlet, createFileRoute } from "@tanstack/react-router";
import { articlesQueryOptions, preloadProviderQuery } from "#/features/provider-app/query-options";

export const Route = createFileRoute("/osteopathy/articles")({
	component: () => <Outlet />,
	loader: ({ context }) => preloadProviderQuery(context.queryClient, articlesQueryOptions()),
});
