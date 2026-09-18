import { createFileRoute } from "@tanstack/react-router";
import { PublicDetailsPage } from "#/features/provider-app/profile-settings/public-details-page";

export const Route = createFileRoute("/$service/public-details")({
	component: PublicDetailsPage,
});
