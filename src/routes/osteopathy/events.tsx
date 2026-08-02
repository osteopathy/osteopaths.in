import { createFileRoute } from "@tanstack/react-router";
import { EventsPage } from "#/features/provider-app/events";

export const Route = createFileRoute("/osteopathy/events")({
	component: EventsPage,
});
