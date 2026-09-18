import { createFileRoute } from "@tanstack/react-router";
import { PaymentsPage } from "#/features/provider-app/payments";
import { paymentsQueryOptions, preloadProviderQuery } from "#/features/provider-app/query-options";

export const Route = createFileRoute("/$service/payments")({
	loader: ({ context, params }) =>
		preloadProviderQuery(context.queryClient, paymentsQueryOptions(params.service, {})),
	component: PaymentsPage,
});
