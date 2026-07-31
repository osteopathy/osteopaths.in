import { createFileRoute } from "@tanstack/react-router";
import { ModuleEmptyState } from "#/components/provider-app/module-empty-state";

export const Route = createFileRoute("/app/settings")({
	component: () => (
		<ModuleEmptyState
			title="Profile & Settings"
			description="Configure your app tabs and profile here. Settings arrive with the profile section."
		/>
	),
});
