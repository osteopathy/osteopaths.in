import { createFileRoute } from "@tanstack/react-router";
import { InboxConversationPage } from "#/features/provider-app/inbox";
import {
	inboxConversationQueryOptions,
	inboxSummaryQueryOptions,
	preloadProviderQuery,
	profileSummaryQueryOptions,
} from "#/features/provider-app/query-options";

export const Route = createFileRoute("/$service/inbox/$conversationId")({
	component: () => <InboxConversationPage conversationId={Route.useParams().conversationId} />,
	loader: ({ context, params }) => Promise.all([
		preloadProviderQuery(context.queryClient, inboxConversationQueryOptions(params.service, params.conversationId)),
		preloadProviderQuery(context.queryClient, inboxSummaryQueryOptions(params.service)),
		preloadProviderQuery(context.queryClient, profileSummaryQueryOptions(params.service)),
	]),
});
