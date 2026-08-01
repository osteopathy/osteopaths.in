import { createFileRoute } from "@tanstack/react-router";
import { ClientsPage } from "#/features/provider-app/clients";

export const Route = createFileRoute("/app/clients")({
	component: ClientsPage,
});
