import { ClientEditor } from "./editor";

export function NewClientPage({ onSaved }: { onSaved: () => Promise<void> | void }) {
	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div className="mb-4">
					<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Clients</p>
					<h1 className="mt-1 text-xl font-semibold">New client</h1>
				</div>
				<ClientEditor mode="create" onSaved={onSaved} />
			</section>
		</main>
	);
}
