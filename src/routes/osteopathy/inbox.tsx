import { createFileRoute } from "@tanstack/react-router";
import { InboxPage } from "#/features/provider-app/inbox";

export const Route = createFileRoute("/osteopathy/inbox")({
	component: InboxPage,
});
