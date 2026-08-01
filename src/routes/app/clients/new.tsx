import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { ClientEditor } from "#/components/provider-app/client-editor.tsx";
import { createClientFn } from "#/features/provider-app/clients.functions";

export const Route = createFileRoute("/app/clients/new")({
	component: NewClientPage,
});

function NewClientPage() {
	const navigate = useNavigate();
	const createClient = useServerFn(createClientFn);
	const queryClient = useQueryClient();

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div className="mb-4">
					<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Clients</p>
					<h1 className="mt-1 text-xl font-semibold">New client</h1>
				</div>
				<ClientEditor
					mode="create"
					onSaved={async () => {
						await queryClient.invalidateQueries({ queryKey: ["provider-app", "clients"] });
						await navigate({ to: "/app/clients" });
					}}
					serverFn={createClient}
				/>
			</section>
		</main>
	);
}
