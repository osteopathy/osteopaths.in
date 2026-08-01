import { createFileRoute } from "@tanstack/react-router";
import { ModuleEmptyState } from "#/components/provider-app/module-empty-state";

export const Route = createFileRoute("/osteopathy/appointments")({
	component: () => (
		<ModuleEmptyState
			title="Appointments"
			description="Appointment filters and your daily schedule will appear here."
		/>
	),
});
