import { createFileRoute } from "@tanstack/react-router";
import { OfferingsPage } from "#/features/provider-app/offerings";

export const Route = createFileRoute("/app/offerings")({
	component: OfferingsPage,
});
