import { DEFAULT_TIME_ZONE } from "#/lib/time-zone";
import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import { Button } from "#/components/ui/button";
import { Checkbox } from "#/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "#/components/ui/dialog";
import { NativeSelect, NativeSelectOption } from "#/components/ui/native-select";
import { RadioGroup, RadioGroupItem } from "#/components/ui/radio-group";
import { AppointmentEditor } from "../appointments/editor";
import { appointmentMinutes, formatAppointmentTimeRange, groupAppointmentsByDay } from "../appointments/appointment-list";
import { AppointmentStatusPill } from "../appointments/status-pill";
import { ClientStatusPill } from "./client-status-pill";
import { ClientEditor } from "./editor";
import { listClientMergeTargetsFn, mergeClientProfilesFn, previewClientMergeFn } from "./functions";
import type { ClientAppointmentSummary, ClientAppointmentView, ClientMergeField, ClientProfile, ClientMergePreview } from "./server";
import { clientAppointmentsQueryOptions, clientQueryOptions, providerAppQueryKeys } from "../query-options";
import { useProviderServiceParam } from "../use-provider-service-param";
import { useProviderTimezone } from "../use-provider-timezone";

const views: Array<{ value: ClientAppointmentView; label: string }> = [
	{ value: "upcoming", label: "Upcoming" },
	{ value: "past", label: "Past" },
	{ value: "cancelled", label: "Cancelled" },
	{ value: "all", label: "All" },
];

export function ClientDetailPage({ clientId }: { clientId: string }) {
	const providerTimezone = useProviderTimezone();
	const zone = providerTimezone || DEFAULT_TIME_ZONE;
	const queryClient = useQueryClient();
	const navigate = useNavigate();
	const service = useProviderServiceParam();
	const [view, setView] = useState<ClientAppointmentView>("upcoming");
	const [cursor, setCursor] = useState<string | undefined>();
	const [editorOpen, setEditorOpen] = useState(false);
	const [addingAppointment, setAddingAppointment] = useState(false);
	const [editingClient, setEditingClient] = useState<ClientProfile | null>(null);
	const [mergeOpen, setMergeOpen] = useState(false);
	const [targetId, setTargetId] = useState("");
	const [fieldDecisions, setFieldDecisions] = useState<Partial<Record<ClientMergePreview["conflicts"]["fields"][number]["field"], "target" | "source">>>({});
	const [acknowledgedFields, setAcknowledgedFields] = useState<Set<ClientMergePreview["conflicts"]["fields"][number]["field"]>>(new Set());
	const [responseDecisions, setResponseDecisions] = useState<Record<string, "target" | "source">>({});
	const [acknowledgedResponses, setAcknowledgedResponses] = useState<Set<string>>(new Set());
	const [linkedUserDecision, setLinkedUserDecision] = useState<"none" | "keep-target" | "transfer-source">();
	const [mergeConfirmed, setMergeConfirmed] = useState(false);
	const [appointmentItems, setAppointmentItems] = useState<ClientAppointmentSummary[]>([]);
	const clientQuery = useQuery(clientQueryOptions(service, clientId));
	const appointmentsQuery = useQuery({
		...clientAppointmentsQueryOptions({ service, clientId, view, cursor }),
	});
	const targetsQuery = useQuery({
		queryKey: ["provider-app", "client-merge-targets", clientId],
		queryFn: () => listClientMergeTargetsFn({ data: { service } }) as Promise<ClientProfile[]>,
		enabled: mergeOpen,
	});
	const previewQuery = useQuery({
		queryKey: ["provider-app", "client-merge-preview", clientId, targetId],
		queryFn: () => previewClientMergeFn({ data: { service, sourceClientId: clientId, targetClientId: targetId } }) as Promise<ClientMergePreview>,
		enabled: mergeOpen && Boolean(targetId),
	});
	const resetMergeReview = () => {
		setTargetId("");
		setFieldDecisions({});
		setAcknowledgedFields(new Set());
		setResponseDecisions({});
		setAcknowledgedResponses(new Set());
		setLinkedUserDecision(undefined);
		setMergeConfirmed(false);
	};
	const mergeMutation = useMutation({
		mutationFn: () => {
			const preview = previewQuery.data;
			if (!preview) throw new Error("Review the selected client before merging.");
			return mergeClientProfilesFn({
				data: {
					service,
					sourceClientId: clientId,
					targetClientId: targetId,
					sourceUpdatedAt: preview.sourceUpdatedAt,
					targetUpdatedAt: preview.targetUpdatedAt,
					idempotencyKey: crypto.randomUUID(),
					acknowledgedFields: [...acknowledgedFields],
					fields: fieldDecisions,
					responses: responseDecisions,
					acknowledgedResponses: [...acknowledgedResponses],
					linkedUser: linkedUserDecision,
				},
			});
		},
		onSuccess: async (result) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.clients }),
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.client(clientId) }),
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.clientAppointments(clientId) }),
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.client(result?.targetClientId ?? targetId) }),
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.clientAppointments(result?.targetClientId ?? targetId) }),
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.appointments }),
			]);
			setMergeOpen(false);
			if (result?.targetClientId) await navigate({ to: "/$service/clients/$clientId", params: { service, clientId: result.targetClientId }, replace: true });
		},
	});

	useEffect(() => {
		setCursor(undefined);
		setAppointmentItems([]);
	}, [view]);

	useEffect(() => {
		if (!appointmentsQuery.data || appointmentsQuery.isPlaceholderData) return;
		setAppointmentItems((previous) => cursor ? [...previous, ...appointmentsQuery.data.items] : appointmentsQuery.data.items);
	}, [appointmentsQuery.data, appointmentsQuery.isPlaceholderData, cursor]);

	const client = clientQuery.data;
	const appointments = appointmentItems;
	const targetOptions = useMemo(
		() => (targetsQuery.data ?? []).filter((candidate) => candidate.id !== clientId),
		[clientId, targetsQuery.data],
	);
	const preview = previewQuery.data;
	const unresolvedFieldReview = preview?.conflicts.fields.some((conflict) =>
		conflict.kind === "different" ? !fieldDecisions[conflict.field] : !acknowledgedFields.has(conflict.field),
	) ?? true;
	const unresolvedResponseReview = preview?.conflicts.responses.some((conflict) =>
		conflict.kind === "different" ? !responseDecisions[conflict.fieldId] : !acknowledgedResponses.has(conflict.fieldId),
	) ?? true;
	const reviewReady = Boolean(
		preview &&
		!unresolvedFieldReview &&
		!unresolvedResponseReview &&
		linkedUserDecision &&
		preview.conflicts.linkedUserRelation !== "different" &&
		mergeConfirmed,
	);

	function resetReviewChoices() {
		setFieldDecisions({});
		setAcknowledgedFields(new Set());
		setResponseDecisions({});
		setAcknowledgedResponses(new Set());
		setLinkedUserDecision(undefined);
		setMergeConfirmed(false);
	}

	function selectMergeTarget(value: string) {
		resetReviewChoices();
		setTargetId(value);
	}

	function scalarValue(clientProfile: ClientProfile, field: ClientMergeField) {
		const value = clientProfile[field];
		return typeof value === "string" && value.trim() ? value : "Not provided";
	}

	function startEdit() {
		if (!client) return;
		setEditingClient(client);
		setEditorOpen(true);
	}

	function closeEditor() {
		setEditorOpen(false);
		setEditingClient(null);
	}

	if (clientQuery.isLoading && !client) {
		return <p className="text-sm text-muted-foreground" role="status" aria-live="polite">Loading client...</p>;
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div className="flex items-start justify-between gap-3">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Client profile</p>
						<h1 className="mt-1 text-xl font-semibold">{client?.name ?? "Client not found"}</h1>
						{clientQuery.isFetching && client ? <p className="mt-1 text-xs text-muted-foreground" aria-live="polite">Updating client...</p> : null}
					</div>
					<div className="flex flex-wrap gap-2">
						{client ? <Button type="button" variant="outline" onClick={startEdit}>Edit</Button> : null}
						{client ? <Button type="button" variant="ghost" onClick={() => { resetMergeReview(); setMergeOpen(true); }}>More actions</Button> : null}
					</div>
				</div>
				{clientQuery.error ? (
					<div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert">
						<span>{clientQuery.error instanceof Error ? clientQuery.error.message : "Unable to load client."}</span>
						<Button type="button" size="sm" variant="outline" onClick={() => void clientQuery.refetch()}>Retry</Button>
					</div>
				) : null}
				{client ? (
					<dl className="mt-5 grid gap-4 sm:grid-cols-2">
						<div><dt className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">Email</dt><dd className="mt-1">{client.email || "Not provided"}</dd></div>
						<div><dt className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">Phone</dt><dd className="mt-1">{client.phone || "Not provided"}</dd></div>
						<div><dt className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">Status</dt><dd className="mt-1"><ClientStatusPill status={client.status} /></dd></div>
						<div className="sm:col-span-2"><dt className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">Internal notes</dt><dd className="mt-1 whitespace-pre-wrap">{client.internalNotes || "No internal notes"}</dd></div>
					</dl>
				) : !clientQuery.isLoading && !clientQuery.error ? <p className="mt-4 text-sm text-muted-foreground">Client not found.</p> : null}
			</section>

			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div><h2 className="font-semibold">Appointments</h2><p className="text-sm text-muted-foreground">Add an appointment for this client, or open Appointments to change one.</p></div>
					{client ? <Button type="button" onClick={() => setAddingAppointment(true)}>Add appointment</Button> : null}
					<NativeSelect className="w-40" aria-label="Show appointments" value={view} onChange={(event) => setView(event.currentTarget.value as ClientAppointmentView)}>
						{views.map((item) => <NativeSelectOption key={item.value} value={item.value}>{item.label}</NativeSelectOption>)}
					</NativeSelect>
				</div>
				{appointmentsQuery.isLoading ? <p className="mt-4 text-sm text-muted-foreground" role="status" aria-live="polite">Loading {view} appointments...</p> : null}
				{appointmentsQuery.isFetching && !appointmentsQuery.isLoading ? <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">Updating appointments...</p> : null}
				{appointmentsQuery.error ? <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert"><span>{appointmentsQuery.error instanceof Error ? appointmentsQuery.error.message : "Unable to load appointments."}</span><Button type="button" size="sm" variant="outline" onClick={() => void appointmentsQuery.refetch()}>Retry</Button></div> : null}
				{appointments.length > 0 ? <div className="mt-4 space-y-5">{groupAppointmentsByDay(appointments, zone).map((group) => <section key={group.day} aria-label={group.heading} className="space-y-3"><h3 className="text-sm font-semibold text-muted-foreground">{group.heading}</h3><ul className="space-y-3">{group.appointments.map((appointment) => {
					const minutes = appointmentMinutes(appointment.startAt, appointment.endAt);
					return <li key={appointment.id} className="rounded-xl border border-border bg-background p-3">
						<div className="flex items-start justify-between gap-3">
							<div className="min-w-0">
								<p className="text-base font-semibold">{formatAppointmentTimeRange(appointment.startAt, appointment.endAt, zone)}</p>
								<p className="text-sm text-muted-foreground">{[appointment.offering?.name ?? "No offering", minutes > 0 ? `${minutes} min` : null].filter(Boolean).join(" · ")}</p>
								{appointment.notes ? <p className="mt-1 text-sm text-muted-foreground">{appointment.notes}</p> : null}
							</div>
							<AppointmentStatusPill status={appointment.status} />
						</div>
						<Button nativeButton={false} render={<Link to="/$service/appointments" params={{ service }} />} type="button" size="sm" variant="ghost" className="mt-2">Open appointments</Button>
					</li>;
				})}</ul></section>)}</div> : null}
				{!appointmentsQuery.isLoading && !appointmentsQuery.error && appointments.length === 0 ? (
					<div className="mt-4 rounded-xl border border-dashed border-border px-4 py-8 text-center">
						<p className="text-sm text-muted-foreground">{view === "all" ? `No appointments for ${client?.name ?? "this client"} yet.` : `No ${view} appointments for ${client?.name ?? "this client"}.`}</p>
						<div className="mt-3 flex justify-center gap-2">
							{client ? <Button type="button" size="sm" onClick={() => setAddingAppointment(true)}>Add appointment</Button> : null}
							{view !== "all" ? <Button type="button" size="sm" variant="outline" onClick={() => setView("all")}>Show all</Button> : null}
						</div>
					</div>
				) : null}
				{appointmentsQuery.data?.nextCursor ? <Button type="button" variant="outline" className="mt-4" onClick={() => setCursor(appointmentsQuery.data?.nextCursor ?? undefined)} disabled={appointmentsQuery.isFetching}>Load more</Button> : null}
			</section>

			<ResponsiveFormOverlay description="Add an appointment for this client." onOpenChange={setAddingAppointment} open={addingAppointment} title="Add appointment">
				<AppointmentEditor
					mode="create"
					client={client ? { name: client.name, phone: client.phone, email: client.email } : undefined}
					onSaved={() => {
						setAddingAppointment(false);
						setCursor(undefined);
						void queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.clientAppointments(clientId) });
					}}
				/>
			</ResponsiveFormOverlay>
			<ResponsiveFormOverlay description="Update this client record and your private notes." onOpenChange={(open) => { if (!open) closeEditor(); }} open={editorOpen} title="Edit client">
				<ClientEditor key={editingClient?.id ?? "new"} mode="edit" initialValues={editingClient ?? undefined} onSaved={closeEditor} />
			</ResponsiveFormOverlay>

			<Dialog open={mergeOpen} onOpenChange={(open) => { setMergeOpen(open); if (!open) resetMergeReview(); }}>
				<DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Merge client review</DialogTitle>
						<DialogDescription>Choose a provider-owned target, review every difference, acknowledge one-sided data, and confirm the target as canonical. Nothing changes until you confirm.</DialogDescription>
					</DialogHeader>
					{targetsQuery.isLoading ? <p role="status" aria-live="polite">Loading eligible clients...</p> : (
						<NativeSelect className="w-full" aria-label="Target client" value={targetId} onChange={(event) => selectMergeTarget(event.currentTarget.value)}>
							<NativeSelectOption value="" disabled>Choose target client</NativeSelectOption>
							{targetOptions.map((target) => <NativeSelectOption key={target.id} value={target.id}>{target.name}</NativeSelectOption>)}
						</NativeSelect>
					)}
					{previewQuery.isLoading ? <p role="status" aria-live="polite">Preparing comparison...</p> : null}
					{preview ? (
						<div className="space-y-5 text-sm">
							<div className="grid gap-3 rounded-lg border border-border p-3 sm:grid-cols-2">
								<div><p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">Source profile (will be archived)</p><p className="mt-1 font-medium">{preview.source.name}</p><p>{preview.source.email || "No email"}</p><p>{preview.source.phone || "No phone"}</p><p className="mt-1 text-muted-foreground">{preview.source.linkedUserState === "linked" ? "Linked to a User" : "No linked User"}</p></div>
								<div><p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">Target profile (will remain canonical)</p><p className="mt-1 font-medium">{preview.target.name}</p><p>{preview.target.email || "No email"}</p><p>{preview.target.phone || "No phone"}</p><p className="mt-1 text-muted-foreground">{preview.target.linkedUserState === "linked" ? "Linked to a User" : "No linked User"}</p></div>
							</div>

							<section className="space-y-3">
								<div><h3 className="font-semibold">Client details</h3><p className="text-muted-foreground">Select the value for every difference. A one-sided value must be acknowledged.</p></div>
								{preview.conflicts.fields.length === 0 ? <p className="text-muted-foreground">No scalar differences.</p> : preview.conflicts.fields.map((conflict) => (
									<div key={conflict.field} className="rounded-lg border border-border p-3">
										<div className="grid gap-3 sm:grid-cols-[120px_1fr_1fr]">
											<p className="font-medium capitalize">{conflict.field === "internalNotes" ? "Internal notes" : conflict.field}</p>
											<div><p className="text-xs uppercase text-muted-foreground">Source</p><p className="mt-1 whitespace-pre-wrap">{scalarValue(preview.source, conflict.field)}</p></div>
											<div><p className="text-xs uppercase text-muted-foreground">Target</p><p className="mt-1 whitespace-pre-wrap">{scalarValue(preview.target, conflict.field)}</p></div>
										</div>
										{conflict.kind === "different" ? (
											<RadioGroup className="mt-3 flex flex-wrap gap-4" value={fieldDecisions[conflict.field] ?? ""} onValueChange={(value) => setFieldDecisions((previous) => ({ ...previous, [conflict.field]: value as "target" | "source" }))}>
												<label className="flex items-center gap-2"><RadioGroupItem value="target" />Keep target</label>
												<label className="flex items-center gap-2"><RadioGroupItem value="source" />Use source</label>
											</RadioGroup>
										) : (
											<label className="mt-3 flex items-center gap-2"><Checkbox checked={acknowledgedFields.has(conflict.field)} onCheckedChange={(checked) => setAcknowledgedFields((previous) => { const next = new Set(previous); checked === true ? next.add(conflict.field) : next.delete(conflict.field); return next; })} />Acknowledge this one-sided value</label>
										)}
									</div>
								))}
							</section>

							<section className="space-y-3">
								<div><h3 className="font-semibold">Provider response fields</h3><p className="text-muted-foreground">Resolve every differing response and acknowledge each one-sided response.</p></div>
								{preview.conflicts.responses.length === 0 ? <p className="text-muted-foreground">No response differences.</p> : preview.conflicts.responses.map((conflict) => (
									<div key={conflict.fieldId} className="rounded-lg border border-border p-3">
										<p className="font-medium">{conflict.label}</p>
										<div className="mt-2 grid gap-3 sm:grid-cols-2"><div><p className="text-xs uppercase text-muted-foreground">Source</p><p className="mt-1">{conflict.sourceValue || "No response"}</p></div><div><p className="text-xs uppercase text-muted-foreground">Target</p><p className="mt-1">{conflict.targetValue || "No response"}</p></div></div>
										{conflict.kind === "different" ? (
											<RadioGroup className="mt-3 flex flex-wrap gap-4" value={responseDecisions[conflict.fieldId] ?? ""} onValueChange={(value) => setResponseDecisions((previous) => ({ ...previous, [conflict.fieldId]: value as "target" | "source" }))}>
												<label className="flex items-center gap-2"><RadioGroupItem value="target" />Keep target</label>
												<label className="flex items-center gap-2"><RadioGroupItem value="source" />Use source</label>
											</RadioGroup>
										) : (
											<label className="mt-3 flex items-center gap-2"><Checkbox checked={acknowledgedResponses.has(conflict.fieldId)} onCheckedChange={(checked) => setAcknowledgedResponses((previous) => { const next = new Set(previous); checked === true ? next.add(conflict.fieldId) : next.delete(conflict.fieldId); return next; })} />Acknowledge this one-sided response</label>
										)}
									</div>
								))}
							</section>

							<section className="space-y-3 rounded-lg border border-border p-3">
								<div><h3 className="font-semibold">Linked User</h3><p className="text-muted-foreground">This only changes the provider-scoped link; global User identities are never combined.</p></div>
								<RadioGroup value={linkedUserDecision ?? ""} onValueChange={(value) => setLinkedUserDecision(value as "none" | "keep-target" | "transfer-source")} className="flex flex-wrap gap-4">
									{preview.conflicts.linkedUserRelation === "source-only" ? <label className="flex items-center gap-2"><RadioGroupItem value="transfer-source" />Transfer source link</label> : null}
									{preview.conflicts.linkedUserRelation === "target-only" || preview.conflicts.linkedUserRelation === "same" ? <label className="flex items-center gap-2"><RadioGroupItem value="keep-target" />Keep target link</label> : null}
									{preview.conflicts.linkedUserRelation === "none" ? <label className="flex items-center gap-2"><RadioGroupItem value="none" />Keep both unlinked</label> : null}
								</RadioGroup>
								{preview.conflicts.linkedUserRelation === "different" ? <p className="text-xs text-destructive">These profiles are linked to different Users. The merge is blocked and neither link can be combined.</p> : null}
							</section>

							<label className="flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/5 p-3"><Checkbox checked={mergeConfirmed} onCheckedChange={(checked) => setMergeConfirmed(checked === true)} /><span>I reviewed the choices above and confirm that the selected target remains canonical, source appointments move to it, and the source profile is archived.</span></label>
						</div>
					) : null}
					{mergeMutation.error ? <p className="text-sm text-destructive" role="alert">{mergeMutation.error instanceof Error ? mergeMutation.error.message : "Unable to merge clients."}</p> : null}
					<DialogFooter><Button type="button" variant="outline" onClick={() => setMergeOpen(false)}>Cancel</Button><Button type="button" onClick={() => void mergeMutation.mutateAsync()} disabled={!reviewReady || mergeMutation.isPending}>{mergeMutation.isPending ? "Merging..." : "Confirm reviewed merge"}</Button></DialogFooter>
				</DialogContent>
			</Dialog>
		</main>
	);
}
