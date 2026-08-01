import { createFileRoute } from "@tanstack/react-router";
import { ModuleEmptyState } from "#/components/provider-app/module-empty-state";

export const Route = createFileRoute("/osteopathy/inbox")({
	component: () => (
		<ModuleEmptyState
			title="Inbox"
			description="Client conversations will appear here. Messaging is not connected yet."
		/>
	),
});
