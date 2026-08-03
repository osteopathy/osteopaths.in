import { createFileRoute } from "@tanstack/react-router";
import { OsteopathPublicProfilePage } from "#/features/osteopathy/public-profile-page";

export const Route = createFileRoute("/$username")({
	component: OsteopathPublicProfilePage,
});
