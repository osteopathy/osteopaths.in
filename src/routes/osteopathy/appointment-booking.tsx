import { createFileRoute } from "@tanstack/react-router";
import { AppointmentBookingPage } from "#/features/provider-app/profile-settings/appointment-booking-page";

export const Route = createFileRoute("/osteopathy/appointment-booking")({
	component: AppointmentBookingPage,
});
