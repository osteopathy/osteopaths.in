import { Outlet, createFileRoute } from "@tanstack/react-router";
import {
	inboxSummaryQueryOptions,
	preloadProviderQuery,
	profileSummaryQueryOptions,
} from "#/features/provider-app/query-options";

export const Route = createFileRoute("/osteopathy/inbox")({
	component: () => <Outlet />,
	loader: ({ context }) => Promise.all([
		preloadProviderQuery(context.queryClient, inboxSummaryQueryOptions()),
		preloadProviderQuery(context.queryClient, profileSummaryQueryOptions()),
	]),
});
