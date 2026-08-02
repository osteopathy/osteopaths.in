import { createFileRoute } from "@tanstack/react-router";
import { AppointmentsPage } from "#/features/provider-app/appointments";

export const Route = createFileRoute("/osteopathy/appointments")({
	component: AppointmentsPage,
});
