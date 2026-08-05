import { createFileRoute } from "@tanstack/react-router";
import { ArticlesPage } from "#/features/provider-app/articles";
import { articlesQueryOptions, preloadProviderQuery } from "#/features/provider-app/query-options";

export const Route = createFileRoute("/osteopathy/articles")({
	component: ArticlesPage,
	loader: ({ context }) => preloadProviderQuery(context.queryClient, articlesQueryOptions()),
});
