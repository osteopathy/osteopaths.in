import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ClientDetailPage } from "#/features/provider-app/clients/detail-page";
import { clientQueryOptions, preloadProviderQuery } from "#/features/provider-app/query-options";

export const Route = createFileRoute("/osteopathy/clients/$clientId")({
	component: ClientDetailRoute,
	loader: ({ context, params }) => preloadProviderQuery(context.queryClient, clientQueryOptions(params.clientId)),
});

function ClientDetailRoute() {
	const navigate = useNavigate();
	const { clientId } = Route.useParams();
	return <ClientDetailPage clientId={clientId} onSaved={() => navigate({ to: "/osteopathy/clients" })} />;
}
