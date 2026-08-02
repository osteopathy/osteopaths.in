import { createFileRoute } from "@tanstack/react-router";
import { AppearancePage } from "#/features/provider-app/system-settings/appearance";

export const Route = createFileRoute("/osteopathy/appearance")({
	component: AppearancePage,
});
