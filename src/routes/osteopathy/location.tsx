import { createFileRoute } from "@tanstack/react-router";
import { AppointmentLocationsPage } from "#/features/provider-app/locations";

export const Route = createFileRoute("/osteopathy/location")({
	component: AppointmentLocationsPage,
});
