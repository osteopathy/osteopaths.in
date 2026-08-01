import { createFileRoute } from "@tanstack/react-router";
import { ModuleEmptyState } from "#/components/provider-app/module-empty-state";

export const Route = createFileRoute("/osteopathy/articles")({
	component: () => (
		<ModuleEmptyState
			title="Articles"
			description="Draft and publish practice insights here. Article management is not available yet."
		/>
	),
});
