import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { NewClientPage } from "#/features/provider-app/clients/new-page";

export const Route = createFileRoute("/app/clients/new")({
	component: NewClientRoute,
});

function NewClientRoute() {
	const navigate = useNavigate();
	return <NewClientPage onSaved={() => navigate({ to: "/app/clients" })} />;
}
