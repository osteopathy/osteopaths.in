import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { type ColumnDef } from "@tanstack/react-table";
import { HugeiconsIcon } from "@hugeicons/react";
import { Menu01Icon, RefreshIcon, Search01Icon, UserMultiple02Icon } from "@hugeicons/core-free-icons";
import { DataTable, useDataTable } from "#/components/data-table";
import type { DataTableFeatures, DataTableInstance } from "#/components/data-table/features";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Checkbox } from "#/components/ui/checkbox";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "#/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "#/components/ui/dropdown-menu";
import { Input } from "#/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "#/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "#/components/ui/sheet";
import { toast } from "#/components/ui/toast";
import { deleteUserAccountFn, getAdminUserDetailsFn, listAdminUsersFn, updateUserRolesFn } from "./functions";
import type { AdminAppointmentSummary, AdminUserDetails, AdminUserRole, AdminUserRow, AdminUsersQuery } from "./server";

const APPOINTMENT_STATUSES = ["requested", "pending", "accepted", "confirmed", "completed", "cancelled", "no-show"] as const;

const USER_ROLES: Array<{ value: AdminUserRole; label: string }> = [
	{ value: "user", label: "User" },
	{ value: "service_provider", label: "Provider" },
	{ value: "student", label: "Student" },
	{ value: "admin", label: "Admin" },
];

function roleLabel(role: AdminUserRole) {
	return USER_ROLES.find((option) => option.value === role)?.label ?? role;
}

function formatDate(value: Date | null | undefined) {
	if (!value) return "—";
	return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function statusVariant(status: string | null) {
	if (status === "verified" || status === "completed" || status === "confirmed") return "default" as const;
	if (status === "idle" || status === "pending" || status === "requested") return "secondary" as const;
	return "outline" as const;
}

function AppointmentLine({ appointment }: { appointment: AdminAppointmentSummary }) {
	return (
		<div className="flex items-start justify-between gap-3 rounded-lg border border-border bg-background p-3">
			<div className="min-w-0">
				<p className="truncate text-sm font-medium">{appointment.service}{appointment.offering ? ` · ${appointment.offering}` : ""}</p>
				<p className="mt-1 text-xs text-muted-foreground">{appointment.provider} · {formatDate(appointment.startAt)}</p>
			</div>
			<Badge variant={statusVariant(appointment.status)}>{appointment.status}</Badge>
		</div>
	);
}

function UserDetailsSheet({ userId, onClose }: { userId: string | null; onClose: () => void }) {
	const loadDetails = useServerFn(getAdminUserDetailsFn);
	const { data, isLoading, error } = useQuery<AdminUserDetails>({
		queryKey: ["admin", "user", userId],
		queryFn: () => loadDetails({ data: { userId: userId! } }),
		enabled: Boolean(userId),
	});

	return (
		<Sheet open={Boolean(userId)} onOpenChange={(open) => { if (!open) onClose(); }}>
			<SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
				<SheetHeader className="px-0">
					<SheetTitle>{data?.user.name || "User details"}</SheetTitle>
					<SheetDescription>Account, service relationships, and appointment activity.</SheetDescription>
				</SheetHeader>
				{isLoading ? <p className="py-8 text-sm text-muted-foreground">Loading user details...</p> : null}
				{error ? <p className="py-8 text-sm text-destructive" role="alert">Unable to load this user.</p> : null}
				{data ? (
					<div className="space-y-6">
						<section className="grid gap-3 rounded-xl border border-border bg-muted/20 p-4 sm:grid-cols-2">
							<div><p className="text-xs text-muted-foreground">Email</p><p className="mt-1 break-words text-sm font-medium">{data.user.email}</p></div>
							<div><p className="text-xs text-muted-foreground">Phone</p><p className="mt-1 text-sm font-medium">{data.user.phone || "—"}</p></div>
							<div><p className="text-xs text-muted-foreground">Role</p><p className="mt-1 text-sm font-medium">{data.user.role || "—"}</p></div>
							<div><p className="text-xs text-muted-foreground">Joined</p><p className="mt-1 text-sm font-medium">{formatDate(data.user.createdAt)}</p></div>
						</section>
						<section>
							<h2 className="text-sm font-semibold">Services and providers</h2>
							<div className="mt-3 space-y-2">{data.services.length ? data.services.map((service) => <div key={`${service.id}-${service.provider}`} className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 text-sm"><span className="font-medium">{service.name}</span><span className="text-right text-muted-foreground">{service.provider}</span></div>) : <p className="text-sm text-muted-foreground">No service relationships.</p>}</div>
						</section>
						<section>
							<div className="flex items-center justify-between gap-3"><h2 className="text-sm font-semibold">Recent appointments</h2><span className="text-xs text-muted-foreground">{data.appointments.length} shown</span></div>
							<div className="mt-3 space-y-2">{data.appointments.length ? data.appointments.map((appointment) => <AppointmentLine key={appointment.id} appointment={appointment} />) : <p className="text-sm text-muted-foreground">No appointments.</p>}</div>
						</section>
					</div>
				) : null}
			</SheetContent>
		</Sheet>
	);
}

function RowActions({ row, onView, onDelete, onSetRole, isPending }: { row: AdminUserRow; onView: () => void; onDelete: () => void; onSetRole: (role: AdminUserRole) => void; isPending: boolean }) {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${row.name}`}>
						<HugeiconsIcon icon={Menu01Icon} className="size-4" />
					</Button>
				}
			/>
			<DropdownMenuContent align="end">
				<DropdownMenuItem onClick={onView}>View details</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuSub>
					<DropdownMenuSubTrigger disabled={isPending}>Set role</DropdownMenuSubTrigger>
					<DropdownMenuSubContent align="end">
						{USER_ROLES.map((option) => (
							<DropdownMenuItem key={option.value} disabled={option.value === row.role} onClick={() => onSetRole(option.value)}>
								{option.label}
							</DropdownMenuItem>
						))}
					</DropdownMenuSubContent>
				</DropdownMenuSub>
				<DropdownMenuSeparator />
				<DropdownMenuItem variant="destructive" onClick={onDelete}>Delete user</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

function BulkActionsBar({ count, onSetRole, onClear, isPending }: { count: number; onSetRole: (role: AdminUserRole) => void; onClear: () => void; isPending: boolean }) {
	return (
		<div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2">
			<span className="text-sm font-medium">{count} selected</span>
			<div className="flex flex-wrap items-center gap-2">
				<DropdownMenu>
					<DropdownMenuTrigger render={<Button variant="outline" size="sm" disabled={isPending}>Set role</Button>} />
<DropdownMenuContent align="end">
					{USER_ROLES.map((option) => (
						<DropdownMenuItem key={option.value} onClick={() => onSetRole(option.value)}>
							{option.label}
						</DropdownMenuItem>
					))}
				</DropdownMenuContent>
				</DropdownMenu>
				<Button variant="ghost" size="sm" onClick={onClear} disabled={isPending}>Clear selection</Button>
			</div>
		</div>
	);
}

export function AdminUsersPage() {
	const [search, setSearch] = useState("");
	const [role, setRole] = useState<string>("all");
	const [status, setStatus] = useState<string>("all");
	const [serviceId, setServiceId] = useState<string>("all");
	const [providerId, setProviderId] = useState<string>("all");
	const [appointmentStatus, setAppointmentStatus] = useState<string>("all");
	const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<AdminUserRow | null>(null);
	const deferredSearch = useDeferredValue(search.trim());
	const loadUsers = useServerFn(listAdminUsersFn);
	const updateRoles = useServerFn(updateUserRolesFn);
	const deleteUser = useServerFn(deleteUserAccountFn);
	const queryClient = useQueryClient();
	const [rows, setRows] = useState<AdminUserRow[]>([]);
	const [pageCount, setPageCount] = useState(0);

	const roleMutation = useMutation({
		mutationFn: (input: { userIds: string[]; role: AdminUserRole }) => updateRoles({ data: input }),
		onSuccess: (_result, variables) => {
			setSelectedUserId(null);
			void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
			toast.add({ title: "Role updated", description: `${variables.userIds.length} user(s) set to ${roleLabel(variables.role)}.`, type: "success" });
		},
		onError: () => {
			toast.add({ title: "Role update failed", description: "The selected users could not be updated.", type: "error" });
		},
	});

	const deleteMutation = useMutation({
		mutationFn: (userId: string) => deleteUser({ data: { userId } }),
		onSuccess: () => {
			setDeleteTarget(null);
			if (selectedUserId === deleteTarget?.id) setSelectedUserId(null);
			void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
			void queryClient.removeQueries({ queryKey: ["admin", "user", deleteTarget?.id] });
			toast.add({ title: "User deleted", description: `${deleteTarget?.name ?? "The user"} and all associated data have been removed.`, type: "success" });
		},
		onError: (error) => {
			toast.add({ title: "User deletion failed", description: error instanceof Error ? error.message : "The account could not be deleted.", type: "error" });
		},
	});

	const handleSetRole = useCallback((userIds: string[], nextRole: AdminUserRole) => {
		roleMutation.mutate({ userIds, role: nextRole });
	}, [roleMutation]);
	const columns = useMemo<ColumnDef<DataTableFeatures, AdminUserRow>[]>(() => [
		{
			id: "select",
			header: ({ table }) => <Checkbox checked={table.getIsAllPageRowsSelected()} indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()} onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} aria-label="Select all users" />,
			cell: ({ row }) => <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} aria-label={`Select ${row.original.name}`} />,
			enableSorting: false,
			enableColumnFilter: false,
			size: 44,
		},
		{
			accessorKey: "name",
			header: "User",
			cell: ({ row }) => <div className="min-w-44"><p className="font-medium">{row.original.name}</p><p className="text-xs text-muted-foreground">{row.original.email}</p></div>,
			enableSorting: true,
		},
		{ accessorKey: "role", header: "Role", cell: ({ row }) => <Badge variant="outline">{row.original.role || "unknown"}</Badge>, enableSorting: true },
		{ accessorKey: "status", header: "Account", cell: ({ row }) => <Badge variant={statusVariant(row.original.status)}>{row.original.status || "unknown"}</Badge>, enableSorting: true },
		{ id: "services", accessorFn: (row) => row.services.join(", "), header: "Services", cell: ({ row }) => <div className="flex max-w-52 flex-wrap gap-1">{row.original.services.length ? row.original.services.map((service) => <Badge key={service} variant="secondary">{service}</Badge>) : <span className="text-sm text-muted-foreground">None</span>}</div>, enableSorting: false },
		{ id: "providers", accessorFn: (row) => row.providers.map((provider) => provider.label).join(", "), header: "Providers", cell: ({ row }) => <div className="max-w-44 text-sm">{row.original.providers.length ? row.original.providers.map((provider) => provider.label).join(", ") : <span className="text-muted-foreground">None</span>}</div>, enableSorting: false },
		{ accessorKey: "appointmentCount", header: "Appointments", cell: ({ row }) => <span className="font-medium">{row.original.appointmentCount}</span>, enableSorting: true },
		{ id: "nextAppointment", accessorFn: (row) => row.nextAppointment?.startAt.getTime() ?? 0, header: "Next appointment", cell: ({ row }) => row.original.nextAppointment ? <div className="min-w-44 text-sm"><p>{formatDate(row.original.nextAppointment.startAt)}</p><p className="text-xs text-muted-foreground">{row.original.nextAppointment.provider}</p></div> : <span className="text-sm text-muted-foreground">None scheduled</span>, enableSorting: false },
		{ accessorKey: "createdAt", header: "Joined", cell: ({ row }) => <span className="whitespace-nowrap text-sm text-muted-foreground">{formatDate(row.original.createdAt)}</span>, enableSorting: true },
		{
			id: "actions",
			header: "",
			cell: ({ row }) => (
				<RowActions
					row={row.original}
					onView={() => setSelectedUserId(row.original.id)}
					onSetRole={(nextRole) => handleSetRole([row.original.id], nextRole)}
					onDelete={() => setDeleteTarget(row.original)}
					isPending={roleMutation.isPending || deleteMutation.isPending}
				/>
			),
			enableSorting: false,
			enableColumnFilter: false,
			enableHiding: false,
			enablePinning: false,
			enableResizing: false,
			size: 48,
		},
	], [handleSetRole, deleteMutation.isPending]);
	const table = useDataTable<AdminUserRow>({
		data: rows,
		columns,
		pageCount,
		getRowId: (row) => row.id,
		manualFiltering: true,
		manualPagination: true,
		manualSorting: true,
	});
	const selectedUserIds = useMemo(() => Object.keys(table.table.state.rowSelection), [table.table.state.rowSelection]);
	const request = useMemo<AdminUsersQuery>(() => ({
		pageIndex: table.table.state.pagination.pageIndex,
		pageSize: table.table.state.pagination.pageSize,
		search: deferredSearch || undefined,
		role: role === "all" ? undefined : role as "user" | "admin" | "service_provider" | "student",
		status: status === "all" ? undefined : status as "verified" | "idle",
		serviceId: serviceId === "all" ? undefined : serviceId,
		providerId: providerId === "all" ? undefined : providerId,
		appointmentStatus: appointmentStatus === "all" ? undefined : appointmentStatus as typeof APPOINTMENT_STATUSES[number],
		sort: table.table.state.sorting
			.filter((sort) => ["name", "email", "role", "status", "createdAt", "appointmentCount"].includes(sort.id))
			.map((sort) => ({ id: sort.id as AdminUsersQuery["sort"][number]["id"], desc: sort.desc })),
	}), [appointmentStatus, deferredSearch, providerId, role, serviceId, status, table.table.state.pagination.pageIndex, table.table.state.pagination.pageSize, table.table.state.sorting]);
	const { data, isLoading, isFetching, error, refetch } = useQuery({
		queryKey: ["admin", "users", request],
		queryFn: () => loadUsers({ data: request }),
	});
	useEffect(() => {
		if (!data) return;
		setRows(data.rows);
		setPageCount(data.pageCount);
	}, [data]);

	return (
		<main className="space-y-5">
			<section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
				<div className="flex flex-wrap items-start justify-between gap-4">
					<div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Admin / Users</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">User directory</h1><p className="mt-1 max-w-2xl text-sm text-muted-foreground">Explore account health, service relationships, providers, and appointment activity from one operational table.</p></div>
					<div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2"><HugeiconsIcon icon={UserMultiple02Icon} className="size-4 text-muted-foreground" /><span className="text-sm font-medium">{data?.rowCount ?? 0} users</span></div>
				</div>
				<div className="mt-5 grid gap-3 md:grid-cols-[minmax(240px,1.5fr)_repeat(4,minmax(140px,1fr))]">
					<div className="relative"><HugeiconsIcon icon={Search01Icon} className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Search name, email, or phone" value={search} onChange={(event) => setSearch(event.target.value)} /></div>
					<Select value={role} onValueChange={(value) => setRole(value ?? "all")}><SelectTrigger><SelectValue placeholder="All roles" /></SelectTrigger><SelectContent><SelectItem value="all">All roles</SelectItem><SelectItem value="user">User</SelectItem><SelectItem value="admin">Admin</SelectItem><SelectItem value="service_provider">Provider</SelectItem><SelectItem value="student">Student</SelectItem></SelectContent></Select>
					<Select value={status} onValueChange={(value) => setStatus(value ?? "all")}><SelectTrigger><SelectValue placeholder="All account states" /></SelectTrigger><SelectContent><SelectItem value="all">All account states</SelectItem><SelectItem value="verified">Verified</SelectItem><SelectItem value="idle">Idle</SelectItem></SelectContent></Select>
					<Select value={serviceId} onValueChange={(value) => setServiceId(value ?? "all")}><SelectTrigger><SelectValue placeholder="All services" /></SelectTrigger><SelectContent><SelectItem value="all">All services</SelectItem>{data?.filterOptions.services.map((service) => <SelectItem key={service.id} value={service.id}>{service.name}</SelectItem>)}</SelectContent></Select>
					<Select value={appointmentStatus} onValueChange={(value) => setAppointmentStatus(value ?? "all")}><SelectTrigger><SelectValue placeholder="Appointment status" /></SelectTrigger><SelectContent><SelectItem value="all">Any appointment</SelectItem>{APPOINTMENT_STATUSES.map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select>
				</div>
				<div className="mt-3 flex flex-wrap items-center gap-2"><Select value={providerId} onValueChange={(value) => setProviderId(value ?? "all")}><SelectTrigger className="w-full sm:w-56"><SelectValue placeholder="All providers" /></SelectTrigger><SelectContent><SelectItem value="all">All providers</SelectItem>{data?.filterOptions.providers.map((provider) => <SelectItem key={provider.id} value={provider.id}>{provider.name}</SelectItem>)}</SelectContent></Select><Button variant="ghost" size="sm" onClick={() => { setSearch(""); setRole("all"); setStatus("all"); setServiceId("all"); setProviderId("all"); setAppointmentStatus("all"); }}><HugeiconsIcon icon={RefreshIcon} className="size-4" />Reset filters</Button></div>
			</section>
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-semibold">All users</h2><p className="text-xs text-muted-foreground">Sort, pin, resize, hide, and select columns to shape your operational view.</p></div>{isFetching && !isLoading ? <span className="text-xs text-muted-foreground" role="status">Updating results...</span> : null}</div>
				{error ? <div className="mb-3 flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert"><span>Unable to load users.</span><Button variant="outline" size="sm" onClick={() => void refetch()}>Retry</Button></div> : null}
				{isLoading ? <p className="p-8 text-center text-sm text-muted-foreground" role="status">Loading users...</p> : <DataTable<AdminUserRow> table={table.table as unknown as DataTableInstance<AdminUserRow>} recordCount={data?.rowCount ?? 0} loading={isFetching} actionBar={<BulkActionsBar count={selectedUserIds.length} onSetRole={(nextRole) => handleSetRole(selectedUserIds, nextRole)} onClear={() => table.table.resetRowSelection()} isPending={roleMutation.isPending} />} />}
			</section>
			<UserDetailsSheet userId={selectedUserId} onClose={() => setSelectedUserId(null)} />
			<AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open && !deleteMutation.isPending) setDeleteTarget(null); }}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete {deleteTarget?.name}?</AlertDialogTitle>
						<AlertDialogDescription>This permanently removes the account, their provider profile, and all associated data. This cannot be undone.</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
						<AlertDialogAction variant="destructive" disabled={deleteMutation.isPending} onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}>
							{deleteMutation.isPending ? "Deleting…" : "Delete user"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</main>
	);
}
