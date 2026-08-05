import { useQuery } from "@tanstack/react-query";
import { Button } from "#/components/ui/button";
import { ClientEditor } from "./editor";
import { clientQueryOptions } from "../query-options";

export function ClientDetailPage({ clientId, onSaved }: { clientId: string; onSaved: () => Promise<void> | void }) {
	const { data: client, isLoading, isFetching, error, refetch } = useQuery(clientQueryOptions(clientId));

	if (isLoading && !client) {
		return <p className="text-sm text-muted-foreground" role="status" aria-live="polite">Loading client...</p>;
	}

	if (error && !client) {
		return (
			<div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert">
				<span>{error instanceof Error ? error.message : "Unable to load client."}</span>
				<Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>Retry</Button>
			</div>
		);
	}

	if (!client) {
		return <p className="text-sm text-muted-foreground">Client not found.</p>;
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div className="mb-4">
					<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Clients</p>
					<h1 className="mt-1 text-xl font-semibold">Edit client</h1>
					{isFetching ? <p className="mt-1 text-xs text-muted-foreground" aria-live="polite">Updating client...</p> : null}
				</div>
				<ClientEditor mode="edit" initialValues={client} onSaved={onSaved} />
			</section>
		</main>
	);
}
