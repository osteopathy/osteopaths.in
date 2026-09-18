import { Outlet, createFileRoute } from "@tanstack/react-router";
import {
	inboxSummaryQueryOptions,
	preloadProviderQuery,
	profileSummaryQueryOptions,
} from "#/features/provider-app/query-options";

export const Route = createFileRoute("/$service/inbox")({
	component: () => <Outlet />,
	loader: ({ context, params }) => Promise.all([
		preloadProviderQuery(context.queryClient, inboxSummaryQueryOptions(params.service)),
		preloadProviderQuery(context.queryClient, profileSummaryQueryOptions(params.service)),
	]),
});
