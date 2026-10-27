import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { authClient } from "#/lib/auth-client";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "#/components/ui/alert-dialog";
import { Button, buttonVariants } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "#/components/ui/select";
import { ClientEditor } from "./editor";
import { ClientStatusPill } from "./client-status-pill";
import type { ClientRecord } from "./server";
import { useClientsManagement } from "./use-clients-management";
import { useProviderServiceParam } from "../use-provider-service-param";

type ClientStatusFilter = "active" | "archived" | "blocked" | "all";

export function ClientsPage() {
	const service = useProviderServiceParam();
	const { data: session } = authClient.useSession();
	const [search, setSearch] = useState("");
	const [statusFilter, setStatusFilter] = useState<ClientStatusFilter>("active");
	const [editorOpen, setEditorOpen] = useState(false);
	const [editingClient, setEditingClient] = useState<ClientRecord | null>(null);
	const filters = useMemo(() => ({
		search: search.trim() || undefined,
		status: statusFilter === "all" ? undefined : statusFilter,
	}), [search, statusFilter]);
	const {
		clients,
		isLoading,
		isRefreshing,
		error,
		retry,
		archive,
		restore,
		isArchiving,
		isRestoring,
	} = useClientsManagement(Boolean(session?.user), filters);

	function startCreate() {
		setEditingClient(null);
		setEditorOpen(true);
	}

	function startEdit(client: ClientRecord) {
		setEditingClient(client);
		setEditorOpen(true);
	}

	function closeEditor() {
		setEditorOpen(false);
		setEditingClient(null);
	}

	if (!session?.user) {
		return (
			<main className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
				<h1 className="text-lg font-semibold">Clients</h1>
				<p className="text-sm text-muted-foreground">Please sign in to manage your client directory.</p>
			</main>
		);
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div className="flex items-start justify-between gap-3">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Clients</p>
						<h1 className="mt-1 text-xl font-semibold">Client directory</h1>
					</div>
					<Button type="button" onClick={startCreate}>Add client</Button>
				</div>
				{error ? (
					<div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert">
						<span>{error instanceof Error ? error.message : "Unable to load clients."}</span>
						<Button type="button" size="sm" variant="outline" onClick={() => void retry()}>Retry</Button>
					</div>
				) : null}
				<div className="mt-4 grid gap-3 sm:grid-cols-[1.5fr_180px]">
					<Input placeholder="Search by name or phone" value={search} onChange={(event) => setSearch(event.target.value)} />
					<Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as ClientStatusFilter)}>
						<SelectTrigger><SelectValue placeholder="All statuses" /></SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All</SelectItem>
							<SelectItem value="active">Active</SelectItem>
							<SelectItem value="archived">Archived</SelectItem>
							<SelectItem value="blocked">Blocked</SelectItem>
						</SelectContent>
					</Select>
				</div>
			</section>

			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				{isLoading ? <p className="text-sm text-muted-foreground" role="status" aria-live="polite">Loading clients...</p> : null}
				{isRefreshing ? <p className="mb-3 text-xs text-muted-foreground" aria-live="polite">Updating results...</p> : null}
				{clients.length > 0 ? (
					<ul className="space-y-3">
						{clients.map((client) => (
							<li key={client.id} className="rounded-xl border border-border bg-background p-3">
								<div className="flex items-start justify-between gap-3">
									<div className="min-w-0">
										<p className="truncate font-semibold text-foreground">{client.name}</p>
										{client.phone ? <a href={`tel:${client.phone}`} className="block text-sm text-muted-foreground underline-offset-2 hover:underline">{client.phone}</a> : null}
										{client.email ? <p className="truncate text-sm text-muted-foreground">{client.email}</p> : null}
										{!client.phone && !client.email ? <p className="text-sm text-muted-foreground">No contact details</p> : null}
									</div>
									<ClientStatusPill status={client.status} />
								</div>
								<div className="mt-3 flex flex-wrap items-center gap-2">
									<Link
										to="/$service/clients/$clientId"
										params={{ service, clientId: client.id }}
										className={buttonVariants({ variant: "outline", size: "sm" })}
									>
										View
									</Link>
									<Button type="button" variant="outline" size="sm" onClick={() => startEdit(client)}>Edit</Button>
									{client.status === "archived" ? (
										<Button size="sm" variant="secondary" onClick={() => void restore(client.id)} disabled={isRestoring}>Restore</Button>
									) : (
										<AlertDialog>
											<AlertDialogTrigger render={<Button size="sm" variant="ghost" disabled={isArchiving} />}>Archive</AlertDialogTrigger>
											<AlertDialogContent>
												<AlertDialogHeader><AlertDialogTitle>Archive this client?</AlertDialogTitle><AlertDialogDescription>This keeps the client record but removes them from the active directory.</AlertDialogDescription></AlertDialogHeader>
												<AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => void archive(client.id)}>Archive</AlertDialogAction></AlertDialogFooter>
											</AlertDialogContent>
										</AlertDialog>
									)}
								</div>
							</li>
						))}
					</ul>
				) : !isLoading && !error ? (
					<div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
						<p className="text-sm text-muted-foreground">{search.trim() || statusFilter !== "active" ? `No ${statusFilter === "all" ? "" : `${statusFilter} `}clients${search.trim() ? ` match "${search.trim()}"` : ""}.` : "No clients yet. Add your first client, or they appear here when someone books."}</p>
						<div className="mt-3 flex justify-center gap-2">
							{search.trim() || statusFilter !== "active"
								? <Button type="button" size="sm" variant="outline" onClick={() => { setSearch(""); setStatusFilter("active"); }}>Clear filters</Button>
								: <Button type="button" size="sm" onClick={startCreate}>Add client</Button>}
						</div>
					</div>
				) : null}
			</section>

			<ResponsiveFormOverlay
				description={editingClient ? "Update this client record and your private notes." : "Add a client to your private provider directory."}
				onOpenChange={(open) => {
					if (!open) closeEditor();
				}}
				open={editorOpen}
				title={editingClient ? "Edit client" : "Add client"}
			>
				<ClientEditor
					key={editingClient?.id ?? "new"}
					mode={editingClient ? "edit" : "create"}
					initialValues={editingClient ?? undefined}
					onSaved={closeEditor}
				/>
			</ResponsiveFormOverlay>
		</main>
	);
}
