import { createFileRoute } from "@tanstack/react-router";
import { InboxListPage } from "#/features/provider-app/inbox";

export const Route = createFileRoute("/osteopathy/inbox/")({
	component: InboxListPage,
});
