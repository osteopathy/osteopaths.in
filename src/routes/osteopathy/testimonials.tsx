import { createFileRoute } from "@tanstack/react-router";
import { ModuleEmptyState } from "#/components/provider-app/module-empty-state";

export const Route = createFileRoute("/osteopathy/testimonials")({
	component: () => (
		<ModuleEmptyState
			title="Testimonials"
			description="Collect and review patient feedback here. Testimonial management is not available yet."
		/>
	),
});
