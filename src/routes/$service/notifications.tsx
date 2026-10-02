import { createFileRoute } from "@tanstack/react-router";
import { ModuleEmptyState } from "#/components/provider-app/module-empty-state";

export const Route = createFileRoute("/$service/notifications")({
	component: () => (
		<ModuleEmptyState
			title="Activity log"
			description="Booking requests and changes to your Appointments will appear here. It is not connected yet."
		/>
	),
});
