import { createFileRoute } from "@tanstack/react-router";
import { AvailabilityPage } from "#/features/provider-app/profile-settings/availability-page";
import {
	preloadProviderQuery,
	profileSummaryQueryOptions,
	providerLocationSettingsQueryOptions,
} from "#/features/provider-app/query-options";

export const Route = createFileRoute("/osteopathy/availability")({
	component: AvailabilityPage,
	loader: ({ context }) => Promise.all([
		preloadProviderQuery(context.queryClient, profileSummaryQueryOptions()),
		preloadProviderQuery(context.queryClient, providerLocationSettingsQueryOptions()),
	]),
});
