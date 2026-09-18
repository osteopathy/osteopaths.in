import { createFileRoute } from "@tanstack/react-router";
import { AdminServiceDetailPage } from "#/features/admin/services/detail";

export const Route = createFileRoute("/admin/services/$serviceId")({
	component: ServiceDetailRoute,
});

function ServiceDetailRoute() {
	const { serviceId } = Route.useParams();
	return <AdminServiceDetailPage serviceId={serviceId} />;
}
