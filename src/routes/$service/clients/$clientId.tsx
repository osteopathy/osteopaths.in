import { createFileRoute } from "@tanstack/react-router";
import { ClientDetailPage } from "#/features/provider-app/clients/detail-page";
import { clientQueryOptions, preloadProviderQuery } from "#/features/provider-app/query-options";

export const Route = createFileRoute("/$service/clients/$clientId")({
	component: ClientDetailRoute,
	loader: ({ context, params }) => preloadProviderQuery(context.queryClient, clientQueryOptions(params.service, params.clientId)),
});

function ClientDetailRoute() {
	const { clientId } = Route.useParams();
	return <ClientDetailPage clientId={clientId} />;
}
