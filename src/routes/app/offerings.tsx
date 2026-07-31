import { createFileRoute } from "@tanstack/react-router";
import { ModuleEmptyState } from "#/components/provider-app/module-empty-state";

export const Route = createFileRoute("/app/offerings")({
	component: () => (
		<ModuleEmptyState
			title="Offerings"
			description="Manage consultation types and prices here. Offering management is being scoped next."
		/>
	),
});
