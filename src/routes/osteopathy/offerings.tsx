import { createFileRoute } from "@tanstack/react-router";
import { OfferingsPage } from "#/features/provider-app/offerings";

export const Route = createFileRoute("/osteopathy/offerings")({
	component: OfferingsPage,
});
