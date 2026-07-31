import { createFileRoute } from "@tanstack/react-router";
import { ModuleEmptyState } from "#/components/provider-app/module-empty-state";

export const Route = createFileRoute("/app/clients")({
	component: () => (
		<ModuleEmptyState
			title="Clients"
			description="Manage your client directory here. Client management arrives with the Client CRUD ticket."
		/>
	),
});
