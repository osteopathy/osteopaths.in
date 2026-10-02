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
import { useAppointments } from "./use-appointments";
import { listAppointmentImpactAlertsFn } from "./functions";
import { AppointmentEditor } from "./editor";
import type { AppointmentRecord, AppointmentStatus } from "./server";
import { ClientEditor } from "../clients/editor";
import { useProviderServiceParam } from "../use-provider-service-param";
import { formatDateTimeInZone } from "../format-in-zone";
import { useProviderTimezone } from "../use-provider-timezone";

const STATUS_OPTIONS: Array<{ value: AppointmentStatus | "all"; label: string }> = [
	{ value: "all", label: "All statuses" },
	{ value: "requested", label: "Requested" },
	{ value: "pending", label: "Pending" },
	{ value: "accepted", label: "Accepted" },
	{ value: "confirmed", label: "Confirmed" },
	{ value: "completed", label: "Completed" },
	{ value: "cancelled", label: "Cancelled" },
];
const appointmentFilterFields = {
	dateRange: { type: "date-range", label: "Date range" },
} as const;
export const appointmentFilterSchema = defineForm(appointmentFilterFields);

export function AppointmentsPage() {
	const providerTimezone = useProviderTimezone();
	const formatAppointmentDate = (value: Date | number | string) => formatDateTimeInZone(value, providerTimezone);
	const service = useProviderServiceParam();
	const { data: session } = authClient.useSession();
	const [dateRange, setDateRange] = useState<DateRangeValue>({});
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
	const formatFilterDate = (value?: Date) => {
		if (!value) return undefined;
		const year = value.getFullYear();
		const month = String(value.getMonth() + 1).padStart(2, "0");
		const day = String(value.getDate()).padStart(2, "0");
		return `${year}-${month}-${day}`;
	};
	const filters = useMemo(() => ({
		from: formatFilterDate(dateRange.from),
		to: formatFilterDate(dateRange.to),
		status: status === "all" ? undefined : status,
	}), [dateRange, status]);
	const { appointments, isLoading, isRefreshing, error, retry, transition, transitionError, isTransitioning } = useAppointments(Boolean(session?.user), filters);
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
				<p className="mt-1 text-sm text-muted-foreground">Filter appointments by date and status.</p>
				<div className="mt-4 grid gap-3 sm:grid-cols-3">
					<Form
						fields={appointmentFilterFields}
						onSubmit={() => undefined}
						onValuesChange={(values) => setDateRange((values.dateRange as DateRangeValue | undefined) ?? {})}
					>
						{(Render) => <Render path="dateRange" />}
					</Form>
					<label className="space-y-1 text-sm font-medium">Status<Select value={status} onValueChange={(value) => setStatus(value as AppointmentStatus | "all")}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{STATUS_OPTIONS.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent></Select></label>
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
				{appointments.length > 0 ? <ul className="space-y-3">{appointments.map((appointment) => <li key={appointment.id} className="rounded-xl border border-border bg-background p-3"><div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{appointment.patientName}</p><p className="text-sm text-muted-foreground">{formatAppointmentDate(appointment.startAt)} to {formatAppointmentDate(appointment.endAt)}</p><p className="text-sm text-muted-foreground">{appointment.patientPhone}</p></div><span className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">{appointment.status}</span></div><div className="mt-3 flex flex-wrap gap-2">{appointment.clientId ? <Link to="/$service/clients/$clientId" params={{ service, clientId: appointment.clientId }} className={buttonVariants({ variant: "ghost", size: "sm" })}>View client</Link> : <Button type="button" size="sm" variant="outline" onClick={() => { setClientLinkNotice(null); setAddingClientFor(appointment); }}>Add client</Button>}{["requested", "pending", "accepted", "confirmed"].includes(appointment.status) ? <Button type="button" size="sm" variant="outline" onClick={() => { setEditingAppointment(appointment); setEditorOpen(true); }}>Edit appointment</Button> : null}{["requested", "pending", "accepted"].includes(appointment.status) ? <><Button type="button" size="sm" onClick={() => void transition({ appointmentId: appointment.id, status: "confirmed" })} disabled={isTransitioning}>Confirm</Button><Button type="button" size="sm" variant="outline" onClick={() => void transition({ appointmentId: appointment.id, status: "rejected" })} disabled={isTransitioning}>Reject</Button></> : null}{appointment.status === "confirmed" ? <><Button type="button" size="sm" variant="outline" onClick={() => void transition({ appointmentId: appointment.id, status: "completed" })} disabled={isTransitioning}>Complete</Button><Button type="button" size="sm" variant="outline" onClick={() => void transition({ appointmentId: appointment.id, status: "no-show" })} disabled={isTransitioning}>No-show</Button></> : null}{["requested", "pending", "accepted", "confirmed"].includes(appointment.status) ? <Button type="button" size="sm" variant="ghost" onClick={() => void transition({ appointmentId: appointment.id, status: "cancelled" })} disabled={isTransitioning}>Cancel</Button> : null}</div></li>)}</ul> : !isLoading && !error ? <p className="text-sm text-muted-foreground">No appointments match the current filters.</p> : null}
			</section>
		</main>
	);
}
