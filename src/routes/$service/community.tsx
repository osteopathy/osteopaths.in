import { createFileRoute } from "@tanstack/react-router";
import { CommunityRoomPage } from "#/features/provider-app/community";
import { communityMembershipQueryOptions, communityMessagesQueryOptions, preloadProviderQuery } from "#/features/provider-app/query-options";

export const Route = createFileRoute("/$service/community")({
	component: CommunityRoomPage,
	loader: ({ context, params }) => Promise.all([
		preloadProviderQuery(context.queryClient, communityMembershipQueryOptions(params.service)),
		preloadProviderQuery(context.queryClient, communityMessagesQueryOptions(params.service)),
	]),
});
