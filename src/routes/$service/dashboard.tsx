import { createFileRoute, redirect } from "@tanstack/react-router";

// The workspace page was removed; Appointments is the first tab. Sign-in and old links still point here.
export const Route = createFileRoute("/$service/dashboard")({
	beforeLoad: ({ params }) => {
		throw redirect({ to: "/$service/appointments", params: { service: params.service }, replace: true });
	},
});
