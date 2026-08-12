import { createFileRoute } from "@tanstack/react-router";
import { ArticlesPage } from "#/features/provider-app/articles";

export const Route = createFileRoute("/osteopathy/articles/")({
	component: ArticlesPage,
});
