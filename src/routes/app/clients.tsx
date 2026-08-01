import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "#/components/ui/select";
import { archiveClientFn, listClientsFn, restoreClientFn } from "#/features/provider-app/clients.functions";
import type { ClientRecord } from "#/features/provider-app/clients.server";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/app/clients")({
	component: ClientsPage,
});

function ClientsPage() {
	const { data: session } = authClient.useSession();
	const listClients = useServerFn(listClientsFn);
	const archiveClient = useServerFn(archiveClientFn);
	const restoreClient = useServerFn(restoreClientFn);
	const queryClient = useQueryClient();
	const [search, setSearch] = useState("");
	const [statusFilter, setStatusFilter] = useState<"active" | "archived" | "blocked" | "all">("active");

	const filters = useMemo(
		() => ({
			search: search.trim() || undefined,
			status: statusFilter === "all" ? undefined : statusFilter,
		}),
		[search, statusFilter],
	);

	const { data: clients = [], isLoading } = useQuery<ClientRecord[]>({
		queryKey: ["provider-app", "clients", filters],
		queryFn: () => listClients({ data: filters }),
		enabled: Boolean(session?.user),
	});

	const archiveMutation = useMutation({
		mutationFn: async (clientId: string) => archiveClient({ data: { clientId } }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ["provider-app", "clients"] });
		},
	});

	const restoreMutation = useMutation({
		mutationFn: async (clientId: string) => restoreClient({ data: { clientId } }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ["provider-app", "clients"] });
		},
	});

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
					<Button asChild>
						<Link to="/app/clients/new">Add client</Link>
					</Button>
				</div>

				<div className="mt-4 grid gap-3 sm:grid-cols-[1.5fr_180px]">
					<Input
						placeholder="Search by name"
						value={search}
						onChange={(event) => setSearch(event.target.value)}
					/>
					<Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as typeof statusFilter)}>
						<SelectTrigger>
							<SelectValue placeholder="All statuses" />
						</SelectTrigger>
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
				{isLoading ? <p className="text-sm text-muted-foreground">Loading clients...</p> : null}
				{clients.length === 0 ? (
					<p className="text-sm text-muted-foreground">No clients match the current filters.</p>
				) : (
					<ul className="space-y-3">
						{clients.map((client) => (
							<li key={client.id} className="rounded-xl border border-border bg-background p-3">
								<div className="flex items-start justify-between gap-3">
									<div>
										<p className="font-semibold text-foreground">{client.name}</p>
										<p className="text-sm text-muted-foreground">{client.email || client.phone || "No contact details"}</p>
										<p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted-foreground">{client.status}</p>
									</div>
									<div className="flex flex-wrap items-center gap-2">
										<Button asChild variant="outline" size="sm">
											<Link to={`/app/clients/${client.id}`}>View</Link>
										</Button>
										{client.status === "archived" ? (
											<Button size="sm" variant="secondary" onClick={() => void restoreMutation.mutateAsync(client.id)} disabled={restoreMutation.isPending}>
												Restore
											</Button>
										) : (
											<AlertDialog>
												<AlertDialogTrigger asChild>
													<Button size="sm" variant="outline" disabled={archiveMutation.isPending}>Archive</Button>
												</AlertDialogTrigger>
												<AlertDialogContent>
													<AlertDialogHeader>
														<AlertDialogTitle>Archive this client?</AlertDialogTitle>
														<AlertDialogDescription>This keeps the client record but removes them from the active directory.</AlertDialogDescription>
													</AlertDialogHeader>
													<AlertDialogFooter>
														<AlertDialogCancel>Cancel</AlertDialogCancel>
														<AlertDialogAction onClick={() => void archiveMutation.mutateAsync(client.id)}>Archive</AlertDialogAction>
													</AlertDialogFooter>
												</AlertDialogContent>
											</AlertDialog>
										)}
									</div>
								</div>
							</li>
						))}
					</ul>
				)}
			</section>
		</main>
	);
}
