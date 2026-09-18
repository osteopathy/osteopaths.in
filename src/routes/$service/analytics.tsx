import { createFileRoute } from "@tanstack/react-router";
import { AnalyticsPage } from "#/features/provider-app/analytics";

export const Route = createFileRoute("/$service/analytics")({
	component: AnalyticsPage,
});
