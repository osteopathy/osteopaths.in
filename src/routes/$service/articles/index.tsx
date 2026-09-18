import { createFileRoute } from "@tanstack/react-router";
import { ArticlesPage } from "#/features/provider-app/articles";

export const Route = createFileRoute("/$service/articles/")({
	component: ArticlesPage,
});
