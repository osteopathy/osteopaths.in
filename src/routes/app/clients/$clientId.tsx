import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { ClientEditor } from "#/components/provider-app/client-editor";
import { getClientFn, updateClientFn } from "#/features/provider-app/clients.functions";
import { useQuery } from "@tanstack/react-query";
import type { ClientRecord } from "#/features/provider-app/clients.server";

export const Route = createFileRoute("/app/clients/$clientId")({
	component: ClientDetailPage,
});

function ClientDetailPage() {
	const navigate = useNavigate();
	const { clientId } = Route.useParams();
	const getClient = useServerFn(getClientFn);
	const updateClient = useServerFn(updateClientFn);
	const queryClient = useQueryClient();

	const { data: client, isLoading } = useQuery<ClientRecord>({
		queryKey: ["provider-app", "clients", clientId],
		queryFn: () => getClient({ data: { id: clientId } }),
	});

	if (isLoading || !client) {
		return <p className="text-sm text-muted-foreground">Loading client...</p>;
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div className="mb-4">
					<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Clients</p>
					<h1 className="mt-1 text-xl font-semibold">Edit client</h1>
				</div>
				<ClientEditor
					mode="edit"
					initialValues={client}
					onSaved={async () => {
						await queryClient.invalidateQueries({ queryKey: ["provider-app", "clients"] });
						await navigate({ to: "/app/clients" });
					}}
					serverFn={updateClient}
				/>
			</section>
		</main>
	);
}
