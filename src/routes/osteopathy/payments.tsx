import { createFileRoute } from "@tanstack/react-router";
import { PaymentsPage } from "#/features/provider-app/payments";
import { paymentsQueryOptions, preloadProviderQuery } from "#/features/provider-app/query-options";

export const Route = createFileRoute("/osteopathy/payments")({
	loader: ({ context }) =>
		preloadProviderQuery(context.queryClient, paymentsQueryOptions({})),
	component: PaymentsPage,
});
