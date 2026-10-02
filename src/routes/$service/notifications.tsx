import { createFileRoute } from "@tanstack/react-router";
import { ActivityLogPage } from "#/features/provider-app/activity-log/page";

// Route path stays /notifications so existing links keep working; the page is the Activity log.
export const Route = createFileRoute("/$service/notifications")({
	component: ActivityLogPage,
});
