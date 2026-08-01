import { createFileRoute } from "@tanstack/react-router";
import { ModuleEmptyState } from "#/components/provider-app/module-empty-state";

export const Route = createFileRoute("/osteopathy/availability")({
	component: () => (
		<ModuleEmptyState
			title="Availability"
			description="Set weekly hours and exceptions here. Availability management is not available yet."
		/>
	),
});
