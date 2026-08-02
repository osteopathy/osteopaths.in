import { createFileRoute } from "@tanstack/react-router";
import { LocationPage } from "#/features/provider-app/profile-settings/location-page";

export const Route = createFileRoute("/osteopathy/location")({
	component: LocationPage,
});
