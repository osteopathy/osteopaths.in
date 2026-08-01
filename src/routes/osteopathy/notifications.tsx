import { createFileRoute } from "@tanstack/react-router";
import { ModuleEmptyState } from "#/components/provider-app/module-empty-state";

export const Route = createFileRoute("/osteopathy/notifications")({
	component: () => (
		<ModuleEmptyState
			title="Notifications"
			description="Updates about your practice will appear here. Notification delivery is not connected yet."
		/>
	),
});
