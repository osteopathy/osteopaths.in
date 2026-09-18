import { createFileRoute } from "@tanstack/react-router";
import { AvailabilityPage } from "#/features/provider-app/profile-settings/availability-page";
import {
	preloadProviderQuery,
	profileSummaryQueryOptions,
	providerLocationSettingsQueryOptions,
} from "#/features/provider-app/query-options";

export const Route = createFileRoute("/$service/availability")({
	component: AvailabilityPage,
	loader: ({ context, params }) => Promise.all([
		preloadProviderQuery(context.queryClient, profileSummaryQueryOptions(params.service)),
		preloadProviderQuery(context.queryClient, providerLocationSettingsQueryOptions(params.service)),
	]),
});
