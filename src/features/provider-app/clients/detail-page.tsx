import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ClientEditor } from "./editor";
import { getClientFn, updateClientFn } from "./functions";
import type { ClientRecord } from "./server";

export function ClientDetailPage({ clientId, onSaved }: { clientId: string; onSaved: () => Promise<void> | void }) {
	const getClient = useServerFn(getClientFn);
	const updateClient = useServerFn(updateClientFn);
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
				<ClientEditor mode="edit" initialValues={client} onSaved={onSaved} serverFn={updateClient} />
			</section>
		</main>
	);
}
