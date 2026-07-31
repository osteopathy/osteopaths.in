import { createFileRoute } from "@tanstack/react-router";
import { ModuleEmptyState } from "#/components/provider-app/module-empty-state";

export const Route = createFileRoute("/app/public-details")({
	component: () => (
		<ModuleEmptyState
			title="Public Details"
			description="Edit your public profile here. The public details editor arrives with the profile section."
		/>
	),
});
