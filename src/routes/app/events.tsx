import { createFileRoute } from "@tanstack/react-router";
import { ModuleEmptyState } from "#/components/provider-app/module-empty-state";

export const Route = createFileRoute("/app/events")({
	component: () => (
		<ModuleEmptyState
			title="Events"
			description="Plan workshops and events here. Event management is not available yet."
		/>
	),
});
