import { createFileRoute } from "@tanstack/react-router";
import { AdminServicesPage } from "#/features/admin/services";

export const Route = createFileRoute("/admin/services/")({
	component: AdminServicesPage,
});
