import { createFileRoute } from "@tanstack/react-router";
import { InboxConversationPage } from "#/features/provider-app/inbox";

export const Route = createFileRoute("/osteopathy/inbox/$conversationId")({
	component: () => <InboxConversationPage conversationId={Route.useParams().conversationId} />,
});
