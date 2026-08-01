import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "#/features/provider-app/profile-settings";

export const Route = createFileRoute("/osteopathy/settings")({
	component: SettingsPage,
});
