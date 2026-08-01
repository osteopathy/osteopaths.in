import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "#/features/provider-app/profile-settings";

export const Route = createFileRoute("/app/settings")({
	component: SettingsPage,
});
