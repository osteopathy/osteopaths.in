import { createFileRoute } from "@tanstack/react-router";
import { SponsorshipPage } from "#/features/provider-app/sponsorship";

export const Route = createFileRoute("/osteopathy/sponsorship")({
	component: SponsorshipPage,
});
