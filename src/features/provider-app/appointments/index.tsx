import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { authClient } from "#/lib/auth-client";
import { Link } from "@tanstack/react-router";
import Form from "#/components/form";
import type { DateRangeValue } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import { Button, buttonVariants } from "#/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "#/components/ui/select";
import { appointmentDefaultRangeQueryOptions } from "../query-options";
import { useAppointments } from "./use-appointments";
import { appointmentMinutes, emptyAppointmentsMessage, formatAppointmentTimeRange, groupAppointmentsByDay } from "./appointment-list";
import { AppointmentStatusPill } from "./status-pill";
import { listAppointmentImpactAlertsFn } from "./functions";
import { AppointmentEditor } from "./editor";
import type { AppointmentRecord, AppointmentStatus } from "./server";
import { ClientEditor } from "../clients/editor";
import { useProviderServiceParam } from "../use-provider-service-param";
import { useProviderTimezone } from "../use-provider-timezone";

const STATUS_OPTIONS: Array<{ value: AppointmentStatus | "all"; label: string }> = [
	{ value: "all", label: "All statuses" },
	{ value: "requested", label: "Requested" },
	{ value: "pending", label: "Pending" },
	{ value: "accepted", label: "Accepted" },
	{ value: "confirmed", label: "Confirmed" },
	{ value: "completed", label: "Completed" },
	{ value: "cancelled", label: "Cancelled" },
	{ value: "rejected", label: "Rejected" },
	{ value: "withdrawn", label: "Withdrawn" },
	{ value: "no-show", label: "No-show" },
];
const appointmentFilterFields = {
	dateRange: { type: "date-range", label: "Date range" },
} as const;
export const appointmentFilterSchema = defineForm(appointmentFilterFields);

/** A YYYY-MM-DD day as a local calendar date, the way the date-range picker holds it. */
const parseFilterDate = (value: string) => {
	const [year, month, day] = value.split("-").map(Number);
	return new Date(year, month - 1, day);
};
const formatFilterDate = (value?: Date) => {
	if (!value) return undefined;
	const year = value.getFullYear();
	const month = String(value.getMonth() + 1).padStart(2, "0");
	const day = String(value.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
};

export function AppointmentsPage() {
	const providerTimezone = useProviderTimezone() || Intl.DateTimeFormat().resolvedOptions().timeZone;
	const service = useProviderServiceParam();
	const { data: session } = authClient.useSession();
	// null until the provider picks a range; until then the filter shows today through the last booked day.
	const [pickedRange, setPickedRange] = useState<DateRangeValue | null>(null);
	const [status, setStatus] = useState<AppointmentStatus | "all">("all");
	const [editorOpen, setEditorOpen] = useState(false);
	const [editingAppointment, setEditingAppointment] = useState<AppointmentRecord | null>(null);
	const [addingClientFor, setAddingClientFor] = useState<AppointmentRecord | null>(null);
	const [clientLinkNotice, setClientLinkNotice] = useState<{ clientId: string; message: string } | null>(null);
	const loadImpactAlerts = useServerFn(listAppointmentImpactAlertsFn);
	const { data: impactAlerts = [] } = useQuery({
		queryKey: ["provider-app", "appointment-impact-alerts"],
		queryFn: () => loadImpactAlerts({ data: { service } }),
		enabled: Boolean(session?.user),
	});
	const { data: defaultRange } = useQuery({ ...appointmentDefaultRangeQueryOptions(service), enabled: Boolean(session?.user) });
	const filters = useMemo(() => ({
		from: pickedRange ? formatFilterDate(pickedRange.from) : defaultRange?.from,
		to: pickedRange ? formatFilterDate(pickedRange.to) : defaultRange?.to,
		status: status === "all" ? undefined : status,
	}), [pickedRange, defaultRange, status]);
	const filterFields = useMemo(() => ({
		dateRange: {
			...appointmentFilterFields.dateRange,
			defaultValue: defaultRange ? { from: parseFilterDate(defaultRange.from), to: parseFilterDate(defaultRange.to) } : undefined,
		},
	}), [defaultRange]);
	const { appointments, isLoading, isRefreshing, error, retry, transition, transitionError, isTransitioning } = useAppointments(Boolean(session?.user) && Boolean(defaultRange), filters);
	// Appointments arrive oldest first; group them by the provider's day so the list reads as a schedule.
	// An empty Today or Tomorrow is shown as empty only while no status is filtered.
	const days = useMemo(
		() => groupAppointmentsByDay(appointments, providerTimezone, { from: filters.from, to: filters.to, includeEmptyDays: appointments.length > 0 && !filters.status }),
		[appointments, providerTimezone, filters.from, filters.to, filters.status],
	);
	const [filterResetKey, setFilterResetKey] = useState(0);
	const clearFilters = () => {
		setPickedRange(null);
		setStatus("all");
		setFilterResetKey((key) => key + 1);
	};
	const closeEditor = () => {
		setEditorOpen(false);
		setEditingAppointment(null);
	};
	const closeClientEditor = () => setAddingClientFor(null);

	if (!session?.user) {
		return <main className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-sm"><h1 className="text-lg font-semibold">Appointments</h1><p className="text-sm text-muted-foreground">Please sign in to view your appointments.</p></main>;
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div className="flex items-start justify-between gap-3">
					<div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Appointments</p><h1 className="mt-1 text-xl font-semibold">Your schedule</h1></div>
					<Button type="button" onClick={() => { setEditingAppointment(null); setEditorOpen(true); }}>Add appointment</Button>
				</div>
				<p className="mt-1 text-sm text-muted-foreground">{pickedRange ? "Showing the dates you picked." : "Showing today through your last booked appointment. Change the range to see earlier ones."}</p>
				<div className="mt-4 grid gap-3 sm:grid-cols-2">
					{defaultRange ? (
						<Form
							key={`${defaultRange.from}:${defaultRange.to}:${filterResetKey}`}
							fields={filterFields}
							onSubmit={() => undefined}
							onValuesChange={(values) => {
								const range = (values.dateRange as DateRangeValue | undefined) ?? {};
								const isDefault = formatFilterDate(range.from) === defaultRange.from && formatFilterDate(range.to) === defaultRange.to;
								setPickedRange(isDefault ? null : range);
							}}
						>
							{(Render) => <Render path="dateRange" />}
						</Form>
					) : <div className="h-12 animate-pulse rounded-lg bg-muted" aria-label="Loading date range" />}
					<label className="space-y-1 text-sm font-medium">Status
						<Select value={status} onValueChange={(value) => setStatus(value as AppointmentStatus | "all")} items={STATUS_OPTIONS}>
							<SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
							<SelectContent>{STATUS_OPTIONS.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
						</Select>
					</label>
				</div>
			</section>

			<ResponsiveFormOverlay
				description={editingAppointment ? "Update the date and time for this appointment." : "Add an appointment created directly by your practice."}
				onOpenChange={(open) => { if (!open) closeEditor(); }}
				open={editorOpen}
				title={editingAppointment ? "Edit appointment" : "Add appointment"}
			>
				<AppointmentEditor
					key={editingAppointment?.id ?? "new"}
					mode={editingAppointment ? "edit" : "create"}
					appointment={editingAppointment ?? undefined}
					onSaved={closeEditor}
				/>
			</ResponsiveFormOverlay>
			<ResponsiveFormOverlay
				description="Create a client from this appointment and link the appointment after saving."
				onOpenChange={(open) => { if (!open) closeClientEditor(); }}
				open={Boolean(addingClientFor)}
				title="Add client"
			>
				<ClientEditor
					key={addingClientFor?.id ?? "new-client"}
					mode="create"
					appointmentId={addingClientFor?.id}
					initialValues={addingClientFor ? {
						name: addingClientFor.patientName,
						email: addingClientFor.patientEmail,
						phone: addingClientFor.patientPhone,
						status: "active",
						internalNotes: "",
					} : undefined}
					onSaved={(result) => {
						closeClientEditor();
						if (result?.clientId) {
							setClientLinkNotice({
								clientId: result.clientId,
								message: "Client saved and appointment linked.",
							});
						}
					}}
				/>
			</ResponsiveFormOverlay>

			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				{impactAlerts.length > 0 ? (
					<div className="mb-3 space-y-2" aria-live="polite">
						{impactAlerts.map((alert) => (
							<div key={alert.id} className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950" role="status">
								{alert.message}
							</div>
						))}
					</div>
				) : null}
				{clientLinkNotice ? (
					<div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm" role="status" aria-live="polite">
						<span>{clientLinkNotice.message}</span>
						<div className="flex flex-wrap gap-2">
							<Link
								to="/$service/clients/$clientId"
								params={{ service, clientId: clientLinkNotice.clientId }}
								className={buttonVariants({ size: "sm" })}
							>
								Open client profile
							</Link>
							<Button type="button" size="sm" variant="outline" onClick={() => setClientLinkNotice(null)}>Stay on appointments</Button>
						</div>
					</div>
				) : null}
				{error ? <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert"><span>{error instanceof Error ? error.message : "Unable to load appointments."}</span><Button type="button" size="sm" variant="outline" onClick={() => void retry()}>Retry</Button></div> : null}
				{isRefreshing ? <p className="mb-3 text-xs text-muted-foreground" aria-live="polite">Updating results...</p> : null}
				{isLoading ? <p className="text-sm text-muted-foreground" role="status" aria-live="polite">Loading appointments...</p> : null}
				{transitionError ? <p className="mb-3 text-sm text-destructive">{transitionError}</p> : null}
				{appointments.length > 0 ? <div className="space-y-5">{days.map((group) => <section key={group.day} aria-label={group.heading} className="space-y-3"><h2 className="text-sm font-semibold text-muted-foreground">{group.heading}</h2>{group.appointments.length === 0 ? <p className="rounded-xl border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">No appointments {group.heading.toLowerCase()}.</p> : null}<ul className="space-y-3">{group.appointments.map((appointment) => {
					const minutes = appointmentMinutes(appointment.startAt, appointment.endAt);
					const offeringName = appointment.offeringSnapshot?.name;
					return <li key={appointment.id} className="rounded-xl border border-border bg-background p-3">
						<div className="flex items-start justify-between gap-3">
							<div className="min-w-0">
								<p className="text-base font-semibold">{formatAppointmentTimeRange(appointment.startAt, appointment.endAt, providerTimezone)}</p>
								<p className="mt-0.5 truncate text-sm font-medium">{appointment.patientName}</p>
								<p className="text-sm text-muted-foreground">{[offeringName, minutes > 0 ? `${minutes} min` : null].filter(Boolean).join(" · ")}</p>
								<a href={`tel:${appointment.patientPhone}`} className="text-sm text-muted-foreground underline-offset-2 hover:underline">{appointment.patientPhone}</a>
							</div>
							<AppointmentStatusPill status={appointment.status} />
						</div>
						<div className="mt-3 flex flex-wrap gap-2">{appointment.clientId ? <Link to="/$service/clients/$clientId" params={{ service, clientId: appointment.clientId }} className={buttonVariants({ variant: "ghost", size: "sm" })}>View client</Link> : <Button type="button" size="sm" variant="outline" onClick={() => { setClientLinkNotice(null); setAddingClientFor(appointment); }}>Add client</Button>}{["requested", "pending", "accepted", "confirmed"].includes(appointment.status) ? <Button type="button" size="sm" variant="outline" onClick={() => { setEditingAppointment(appointment); setEditorOpen(true); }}>Edit appointment</Button> : null}{["requested", "pending", "accepted"].includes(appointment.status) ? <><Button type="button" size="sm" onClick={() => void transition({ appointmentId: appointment.id, status: "confirmed" })} disabled={isTransitioning}>Confirm</Button><Button type="button" size="sm" variant="outline" onClick={() => void transition({ appointmentId: appointment.id, status: "rejected" })} disabled={isTransitioning}>Reject</Button></> : null}{appointment.status === "confirmed" ? <><Button type="button" size="sm" variant="outline" onClick={() => void transition({ appointmentId: appointment.id, status: "completed" })} disabled={isTransitioning}>Complete</Button><Button type="button" size="sm" variant="outline" onClick={() => void transition({ appointmentId: appointment.id, status: "no-show" })} disabled={isTransitioning}>No-show</Button></> : null}{["requested", "pending", "accepted", "confirmed"].includes(appointment.status) ? <Button type="button" size="sm" variant="ghost" onClick={() => void transition({ appointmentId: appointment.id, status: "cancelled" })} disabled={isTransitioning}>Cancel</Button> : null}</div>
					</li>;
				})}</ul></section>)}</div> : !isLoading && !error ? <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center"><p className="text-sm text-muted-foreground">{emptyAppointmentsMessage(filters, !pickedRange)}</p><div className="mt-3 flex justify-center gap-2">{!pickedRange && status === "all" ? <Button type="button" size="sm" onClick={() => { setEditingAppointment(null); setEditorOpen(true); }}>Add appointment</Button> : <Button type="button" size="sm" variant="outline" onClick={clearFilters}>Clear filters</Button>}</div></div> : null}
			</section>
		</main>
	);
}
