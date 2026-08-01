import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ClientDetailPage } from "#/features/provider-app/clients/detail-page";

export const Route = createFileRoute("/osteopathy/clients/$clientId")({
	component: ClientDetailRoute,
});

function ClientDetailRoute() {
	const navigate = useNavigate();
	const { clientId } = Route.useParams();
	return <ClientDetailPage clientId={clientId} onSaved={() => navigate({ to: "/osteopathy/clients" })} />;
}
