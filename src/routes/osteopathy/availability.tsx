import { createFileRoute } from "@tanstack/react-router";
import { AvailabilityPage } from "#/features/provider-app/profile-settings/availability-page";

export const Route = createFileRoute("/osteopathy/availability")({
	component: AvailabilityPage,
});
