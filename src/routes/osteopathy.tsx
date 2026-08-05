import { createFileRoute } from "@tanstack/react-router";
import { ProviderAppShell } from "#/components/provider-app/provider-app-shell";
import { RouteErrorBoundary, RoutePendingBoundary } from "#/components/route-boundaries";

export const Route = createFileRoute("/osteopathy")({
	component: ProviderAppShell,
	pendingComponent: () => <RoutePendingBoundary label="Loading provider app" />,
	errorComponent: (props) => (
		<RouteErrorBoundary {...props} label="The provider app could not be loaded" />
	),
});
