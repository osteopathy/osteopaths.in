import { createFileRoute } from "@tanstack/react-router";
import { AppointmentsPage } from "#/features/provider-app/appointments";
import { appointmentsQueryOptions, preloadProviderQuery } from "#/features/provider-app/query-options";

export const Route = createFileRoute("/$service/appointments")({
	component: AppointmentsPage,
	loader: ({ context, params }) => preloadProviderQuery(context.queryClient, appointmentsQueryOptions(params.service, {})),
});
