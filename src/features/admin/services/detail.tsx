import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "#/components/ui/alert-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Textarea } from "#/components/ui/textarea";
import { toast } from "#/components/ui/toast";
import { ApplicationsCard } from "./applications";
import { CommunityModerationCard } from "./community";
import {
	addServiceSpecializationFn,
	addServiceStatDefinitionFn,
	deleteServiceFn,
	getAdminServiceDetailsFn,
	transitionServiceFn,
	updateServiceFn,
	updateServiceSpecializationFn,
	updateServiceStatDefinitionFn,
} from "./functions";
import { OnboardingFieldsCard } from "./onboarding-fields-card";
import { ServiceDefaultsCard } from "./service-defaults-card";
import type { LifecycleAction } from "./lifecycle";
import { slugify, statusVariant } from "./lifecycle";
import type { AdminServiceAuditEntry, AdminServiceDetails } from "./server";
import type { ServiceSpecialization, ServiceStatDefinition } from "#/db/schema";

function formatDateTime(value: Date | null | undefined) {
	if (!value) return "—";
	return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

const HIGH_IMPACT_ACTIONS: LifecycleAction[] = ["retire", "deactivate"];
const ACTION_LABELS: Record<LifecycleAction, string> = {
	activate: "Activate",
	retire: "Retire",
	deactivate: "Deactivate",
};
const ACTION_DESCRIPTIONS: Record<LifecycleAction, string> = {
	activate: "Opens the Service back up for new provider onboarding and public listing.",
	retire: "Blocks new onboarding for this Service. Existing providers are left exactly as they are.",
	deactivate: "Blocks new onboarding and unlists every provider under this Service from public/directory view. No data is deleted.",
};

function availableActions(status: AdminServiceDetails["service"]["status"]): LifecycleAction[] {
	if (status === "draft") return ["activate"];
	if (status === "active") return ["retire", "deactivate"];
	if (status === "retired") return ["activate", "deactivate"];
	return ["activate"]; // deactivated
}

const APPLICATION_REVIEW_MODE_LABELS: Record<AdminServiceDetails["service"]["applicationReviewMode"], string> = {
	manual: "Manual review",
	auto_approve: "Auto-approve",
};
const APPLICATION_REVIEW_MODE_DESCRIPTIONS: Record<AdminServiceDetails["service"]["applicationReviewMode"], string> = {
	manual: "Every onboarding application waits in the review queue below until an admin approves or rejects it.",
	auto_approve: "Onboarding applications skip review — the provider profile is created the instant someone submits.",
};

function EditServiceCard({ service }: { service: AdminServiceDetails["service"] }) {
	const [name, setName] = useState(service.name);
	const [description, setDescription] = useState(service.description);
	const [applicationReviewMode, setApplicationReviewMode] = useState(service.applicationReviewMode);
	const [reason, setReason] = useState("");
	const updateService = useServerFn(updateServiceFn);
	const queryClient = useQueryClient();

	const dirty =
		name.trim() !== service.name ||
		description.trim() !== service.description ||
		applicationReviewMode !== service.applicationReviewMode;

	const mutation = useMutation({
		mutationFn: () =>
			updateService({ data: { serviceId: service.id, name, description, applicationReviewMode, reason: reason || undefined } }),
		onSuccess: () => {
			setReason("");
			void queryClient.invalidateQueries({ queryKey: ["admin", "service", service.id] });
			void queryClient.invalidateQueries({ queryKey: ["admin", "services"] });
			toast.add({ title: "Service updated", type: "success" });
		},
		onError: (error) => {
			toast.add({ title: "Could not update Service", description: error instanceof Error ? error.message : "Please try again.", type: "error" });
		},
	});

	return (
		<form
			className="space-y-4"
			onSubmit={(event) => {
				event.preventDefault();
				mutation.mutate();
			}}
		>
			<div className="space-y-1.5">
				<Label htmlFor="edit-name">Name</Label>
				<Input id="edit-name" value={name} onChange={(event) => setName(event.target.value)} />
			</div>
			<div className="space-y-1.5">
				<Label>Slug</Label>
				<Input value={service.slug} disabled readOnly />
				<p className="text-xs text-muted-foreground">Immutable — set once at creation.</p>
			</div>
			<div className="space-y-1.5">
				<Label htmlFor="edit-description">Description</Label>
				<Textarea id="edit-description" value={description} onChange={(event) => setDescription(event.target.value)} />
			</div>
			<div className="space-y-1.5">
				<Label htmlFor="edit-application-review-mode">Application review mode</Label>
				<select
					id="edit-application-review-mode"
					className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
					value={applicationReviewMode}
					onChange={(event) =>
						setApplicationReviewMode(event.target.value as AdminServiceDetails["service"]["applicationReviewMode"])
					}
				>
					<option value="manual">{APPLICATION_REVIEW_MODE_LABELS.manual}</option>
					<option value="auto_approve">{APPLICATION_REVIEW_MODE_LABELS.auto_approve}</option>
				</select>
				<p className="text-xs text-muted-foreground">{APPLICATION_REVIEW_MODE_DESCRIPTIONS[applicationReviewMode]}</p>
			</div>
			{dirty ? (
				<div className="space-y-1.5">
					<Label htmlFor="edit-reason">Reason (optional)</Label>
					<Input id="edit-reason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Why this change is being made" />
				</div>
			) : null}
			<Button type="submit" size="sm" disabled={!dirty || mutation.isPending || !name.trim() || !description.trim()}>
				{mutation.isPending ? "Saving…" : "Save changes"}
			</Button>
		</form>
	);
}

function LifecycleCard({ service }: { service: AdminServiceDetails["service"] }) {
	const [pending, setPending] = useState<{ action: LifecycleAction; reason: string } | null>(null);
	const transition = useServerFn(transitionServiceFn);
	const queryClient = useQueryClient();

	const mutation = useMutation({
		mutationFn: (input: { action: LifecycleAction; reason?: string }) => transition({ data: { serviceId: service.id, action: input.action, reason: input.reason } }),
		onSuccess: (_result, variables) => {
			setPending(null);
			void queryClient.invalidateQueries({ queryKey: ["admin", "service", service.id] });
			void queryClient.invalidateQueries({ queryKey: ["admin", "services"] });
			toast.add({ title: `Service ${ACTION_LABELS[variables.action].toLowerCase()}d`, type: "success" });
		},
		onError: (error) => {
			toast.add({ title: "Action failed", description: error instanceof Error ? error.message : "Please try again.", type: "error" });
		},
	});

	const actions = availableActions(service.status);

	return (
		<div className="space-y-3">
			<p className="text-sm text-muted-foreground">
				Current status: <Badge variant={statusVariant(service.status)}>{service.status}</Badge>
			</p>
			<div className="flex flex-wrap gap-2">
				{actions.map((action) =>
					HIGH_IMPACT_ACTIONS.includes(action) ? (
						<Button key={action} type="button" variant={action === "deactivate" ? "destructive" : "outline"} size="sm" onClick={() => setPending({ action, reason: "" })} disabled={mutation.isPending}>
							{ACTION_LABELS[action]}
						</Button>
					) : (
						<Button
							key={action}
							type="button"
							variant="outline"
							size="sm"
							disabled={mutation.isPending}
							onClick={() => mutation.mutate({ action })}
						>
							{ACTION_LABELS[action]}
						</Button>
					),
				)}
			</div>
			<AlertDialog open={Boolean(pending)} onOpenChange={(open) => { if (!open && !mutation.isPending) setPending(null); }}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>{pending ? ACTION_LABELS[pending.action] : ""} this Service?</AlertDialogTitle>
						<AlertDialogDescription>{pending ? ACTION_DESCRIPTIONS[pending.action] : ""}</AlertDialogDescription>
					</AlertDialogHeader>
					<div className="space-y-1.5">
						<Label htmlFor="lifecycle-reason">Reason</Label>
						<Textarea
							id="lifecycle-reason"
							required
							value={pending?.reason ?? ""}
							onChange={(event) => setPending((prev) => (prev ? { ...prev, reason: event.target.value } : prev))}
							placeholder="Why is this action being taken?"
						/>
					</div>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={mutation.isPending}>Cancel</AlertDialogCancel>
						<AlertDialogAction
							variant={pending?.action === "deactivate" ? "destructive" : "default"}
							disabled={mutation.isPending || !pending?.reason.trim()}
							onClick={() => pending && mutation.mutate({ action: pending.action, reason: pending.reason })}
						>
							{mutation.isPending ? "Working…" : `Confirm ${pending ? ACTION_LABELS[pending.action].toLowerCase() : ""}`}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}

function DeleteServiceCard({ service, canHardDelete }: { service: AdminServiceDetails["service"]; canHardDelete: boolean }) {
	const [open, setOpen] = useState(false);
	const [reason, setReason] = useState("");
	const deleteService = useServerFn(deleteServiceFn);
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	const mutation = useMutation({
		mutationFn: () => deleteService({ data: { serviceId: service.id, reason } }),
		onSuccess: async () => {
			setOpen(false);
			void queryClient.invalidateQueries({ queryKey: ["admin", "services"] });
			toast.add({ title: "Service deleted", type: "success" });
			await navigate({ to: "/admin/services" });
		},
		onError: (error) => {
			toast.add({ title: "Could not delete Service", description: error instanceof Error ? error.message : "Please try again.", type: "error" });
		},
	});

	return (
		<div className="space-y-2">
			<p className="text-sm text-muted-foreground">
				{canHardDelete
					? "This Service has zero providers and zero onboarding applications, so it can be permanently deleted."
					: "This Service has providers or onboarding applications on it, so it can only be retired or deactivated — not deleted."}
			</p>
			<Button type="button" variant="destructive" size="sm" disabled={!canHardDelete} onClick={() => setOpen(true)}>
				Delete Service
			</Button>
			<AlertDialog open={open} onOpenChange={(next) => { if (!next && !mutation.isPending) setOpen(next); }}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Permanently delete {service.name}?</AlertDialogTitle>
						<AlertDialogDescription>This removes the Service, its hidden organization/team, and its Specializations and Stat definitions. This cannot be undone.</AlertDialogDescription>
					</AlertDialogHeader>
					<div className="space-y-1.5">
						<Label htmlFor="delete-reason">Reason</Label>
						<Textarea id="delete-reason" required value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Why is this Service being deleted?" />
					</div>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={mutation.isPending}>Cancel</AlertDialogCancel>
						<AlertDialogAction variant="destructive" disabled={mutation.isPending || !reason.trim()} onClick={() => mutation.mutate()}>
							{mutation.isPending ? "Deleting…" : "Delete Service"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}

type EntryItem = ServiceSpecialization | ServiceStatDefinition;

function EntryEditorRow({
	item,
	onSave,
	saving,
}: {
	item: EntryItem;
	onSave: (input: { key: string; label: string; description?: string; sortOrder?: number }) => void;
	saving: boolean;
}) {
	const [editing, setEditing] = useState(false);
	const [key, setKey] = useState(item.key);
	const [label, setLabel] = useState(item.label);
	const [description, setDescription] = useState(item.description ?? "");
	const [sortOrder, setSortOrder] = useState(item.sortOrder);

	if (!editing) {
		return (
			<li className="flex items-start justify-between gap-3 rounded-lg border border-border bg-background p-3">
				<div className="min-w-0">
					<p className="text-sm font-medium">{item.label}</p>
					<p className="text-xs text-muted-foreground">key: {item.key}{item.description ? ` · ${item.description}` : ""}</p>
				</div>
				<Button type="button" variant="ghost" size="sm" onClick={() => setEditing(true)}>Edit</Button>
			</li>
		);
	}

	return (
		<li className="space-y-2 rounded-lg border border-primary/30 bg-primary/5 p-3">
			<div className="grid gap-2 sm:grid-cols-2">
				<Input aria-label="Label" value={label} onChange={(event) => setLabel(event.target.value)} placeholder="Label" />
				<Input aria-label="Key" value={key} onChange={(event) => setKey(event.target.value)} placeholder="key" />
			</div>
			<Textarea aria-label="Description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Description (optional)" />
			<Input aria-label="Sort order" type="number" value={sortOrder} onChange={(event) => setSortOrder(Number(event.target.value) || 0)} className="w-28" />
			<div className="flex gap-2">
				<Button
					type="button"
					size="sm"
					disabled={saving || !label.trim()}
					onClick={() => {
						onSave({ key: slugify(key || label), label, description: description || undefined, sortOrder });
						setEditing(false);
					}}
				>
					{saving ? "Saving…" : "Save"}
				</Button>
				<Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>Cancel</Button>
			</div>
		</li>
	);
}

function AddEntryForm({ onAdd, adding, addLabel }: { onAdd: (input: { key: string; label: string; description?: string; sortOrder?: number }) => void; adding: boolean; addLabel: string }) {
	const [label, setLabel] = useState("");
	const [key, setKey] = useState("");
	const [keyTouched, setKeyTouched] = useState(false);
	const [description, setDescription] = useState("");
	const suggestedKey = useMemo(() => slugify(label), [label]);
	const effectiveKey = keyTouched ? key : suggestedKey;

	return (
		<form
			className="space-y-2 rounded-lg border border-dashed border-border p-3"
			onSubmit={(event) => {
				event.preventDefault();
				onAdd({ key: effectiveKey, label, description: description || undefined });
				setLabel("");
				setKey("");
				setKeyTouched(false);
				setDescription("");
			}}
		>
			<div className="grid gap-2 sm:grid-cols-2">
				<Input aria-label="Label" required value={label} onChange={(event) => setLabel(event.target.value)} placeholder="Label" />
				<Input aria-label="Key" required value={effectiveKey} onChange={(event) => { setKeyTouched(true); setKey(event.target.value); }} placeholder="key" />
			</div>
			<Textarea aria-label="Description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Description (optional)" />
			<Button type="submit" size="sm" disabled={adding || !label.trim() || !effectiveKey.trim()}>
				{adding ? "Adding…" : addLabel}
			</Button>
		</form>
	);
}

function SpecializationsCard({ serviceId, specializations }: { serviceId: string; specializations: ServiceSpecialization[] }) {
	const addFn = useServerFn(addServiceSpecializationFn);
	const updateFn = useServerFn(updateServiceSpecializationFn);
	const queryClient = useQueryClient();
	const invalidate = () => void queryClient.invalidateQueries({ queryKey: ["admin", "service", serviceId] });

	const addMutation = useMutation({
		mutationFn: (input: { key: string; label: string; description?: string }) => addFn({ data: { serviceId, ...input } }),
		onSuccess: () => { invalidate(); toast.add({ title: "Specialization added", type: "success" }); },
		onError: (error) => toast.add({ title: "Could not add specialization", description: error instanceof Error ? error.message : undefined, type: "error" }),
	});
	const updateMutation = useMutation({
		mutationFn: (input: { specializationId: string; key: string; label: string; description?: string; sortOrder?: number }) => updateFn({ data: input }),
		onSuccess: () => { invalidate(); toast.add({ title: "Specialization updated", type: "success" }); },
		onError: (error) => toast.add({ title: "Could not update specialization", description: error instanceof Error ? error.message : undefined, type: "error" }),
	});

	return (
		<div className="space-y-3">
			{specializations.length ? (
				<ul className="space-y-2">
					{specializations.map((item) => (
						<EntryEditorRow key={item.id} item={item} saving={updateMutation.isPending} onSave={(input) => updateMutation.mutate({ specializationId: item.id, ...input })} />
					))}
				</ul>
			) : (
				<p className="text-sm text-muted-foreground">No specializations defined yet.</p>
			)}
			<AddEntryForm addLabel="Add specialization" adding={addMutation.isPending} onAdd={(input) => addMutation.mutate(input)} />
		</div>
	);
}

function StatDefinitionsCard({ serviceId, statDefinitions }: { serviceId: string; statDefinitions: ServiceStatDefinition[] }) {
	const addFn = useServerFn(addServiceStatDefinitionFn);
	const updateFn = useServerFn(updateServiceStatDefinitionFn);
	const queryClient = useQueryClient();
	const invalidate = () => void queryClient.invalidateQueries({ queryKey: ["admin", "service", serviceId] });

	const addMutation = useMutation({
		mutationFn: (input: { key: string; label: string; description?: string }) => addFn({ data: { serviceId, ...input } }),
		onSuccess: () => { invalidate(); toast.add({ title: "Stat definition added", type: "success" }); },
		onError: (error) => toast.add({ title: "Could not add stat definition", description: error instanceof Error ? error.message : undefined, type: "error" }),
	});
	const updateMutation = useMutation({
		mutationFn: (input: { statDefinitionId: string; key: string; label: string; description?: string; sortOrder?: number }) => updateFn({ data: input }),
		onSuccess: () => { invalidate(); toast.add({ title: "Stat definition updated", type: "success" }); },
		onError: (error) => toast.add({ title: "Could not update stat definition", description: error instanceof Error ? error.message : undefined, type: "error" }),
	});

	return (
		<div className="space-y-3">
			{statDefinitions.length ? (
				<ul className="space-y-2">
					{statDefinitions.map((item) => (
						<EntryEditorRow key={item.id} item={item} saving={updateMutation.isPending} onSave={(input) => updateMutation.mutate({ statDefinitionId: item.id, ...input })} />
					))}
				</ul>
			) : (
				<p className="text-sm text-muted-foreground">No stat definitions yet.</p>
			)}
			<AddEntryForm addLabel="Add stat definition" adding={addMutation.isPending} onAdd={(input) => addMutation.mutate(input)} />
		</div>
	);
}

function AuditLogTable({ entries }: { entries: AdminServiceAuditEntry[] }) {
	if (!entries.length) return <p className="text-sm text-muted-foreground">No audit history yet.</p>;
	return (
		<ul className="space-y-2">
			{entries.map((entry) => (
				<li key={entry.id} className="rounded-lg border border-border bg-background p-3 text-sm">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<span className="font-medium capitalize">{entry.action.replace(/_/g, " ")}</span>
						<span className="text-xs text-muted-foreground">{formatDateTime(entry.createdAt)}</span>
					</div>
					<p className="mt-1 text-xs text-muted-foreground">
						{entry.actorName || entry.actorEmail || entry.actorUserId}
						{entry.beforeStatus || entry.afterStatus ? ` · ${entry.beforeStatus ?? "—"} → ${entry.afterStatus ?? "—"}` : ""}
					</p>
					{entry.reason ? <p className="mt-1 text-sm">{entry.reason}</p> : null}
				</li>
			))}
		</ul>
	);
}

export function AdminServiceDetailPage({ serviceId }: { serviceId: string }) {
	const loadDetails = useServerFn(getAdminServiceDetailsFn);
	const { data, isLoading, error, refetch } = useQuery({
		queryKey: ["admin", "service", serviceId],
		queryFn: () => loadDetails({ data: { serviceId } }),
	});

	if (isLoading) return <main className="p-8 text-center text-sm text-muted-foreground" role="status">Loading Service...</main>;
	if (error || !data) {
		return (
			<main className="space-y-3">
				<p className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive" role="alert">Unable to load this Service.</p>
				<Button variant="outline" size="sm" onClick={() => void refetch()}>Retry</Button>
			</main>
		);
	}

	const { service, specializations, statDefinitions, auditLog, canHardDelete } = data;

	return (
		<main className="space-y-5">
			<Link to="/admin/services" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
				<HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" /> Back to services
			</Link>

			<section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
				<div className="flex flex-wrap items-center gap-3">
					<h1 className="text-2xl font-semibold tracking-tight">{service.name}</h1>
					<Badge variant={statusVariant(service.status)}>{service.status}</Badge>
				</div>
				<p className="mt-1 text-sm text-muted-foreground">/{service.slug}</p>
				<div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
					<span>{service.providerCount} providers</span>
					<span>{service.applicationCount} onboarding applications</span>
					<span>{service.specializationCount} specializations</span>
					<span>{service.statDefinitionCount} stat definitions</span>
				</div>
			</section>

			<section className="grid gap-5 lg:grid-cols-2">
				<div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
					<h2 className="mb-3 font-semibold">Details</h2>
					<EditServiceCard service={service} />
				</div>
				<div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
					<h2 className="mb-3 font-semibold">Lifecycle</h2>
					<LifecycleCard service={service} />
					<div className="my-4 border-t border-border" />
					<h2 className="mb-3 font-semibold">Delete</h2>
					<DeleteServiceCard service={service} canHardDelete={canHardDelete} />
				</div>
			</section>

			<section className="grid gap-5 lg:grid-cols-2">
				<div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
					<h2 className="mb-3 font-semibold">Specializations</h2>
					<SpecializationsCard serviceId={service.id} specializations={specializations} />
				</div>
				<div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
					<h2 className="mb-3 font-semibold">Stat definitions</h2>
					<StatDefinitionsCard serviceId={service.id} statDefinitions={statDefinitions} />
				</div>
			</section>

			<section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
				<h2 className="mb-3 font-semibold">Onboarding applications</h2>
				<p className="mb-3 text-sm text-muted-foreground">
					{service.applicationReviewMode === "manual"
						? "This Service is in manual review — approve or reject applications below."
						: "This Service auto-approves applications on submission. Past applications still show up here."}
				</p>
				<ApplicationsCard serviceId={service.id} />
			</section>

			<section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
				<h2 className="mb-3 font-semibold">Community room</h2>
				<p className="mb-3 text-sm text-muted-foreground">
					Every approved provider auto-joins this Service's community room. Mute or remove a provider, or remove a message — every action is recorded in the audit log below.
				</p>
				<CommunityModerationCard serviceId={service.id} />
			</section>

			<section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
				<h2 className="mb-3 font-semibold">Provider defaults</h2>
				<ServiceDefaultsCard service={service} />
			</section>

			<section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
				<h2 className="mb-3 font-semibold">Onboarding form</h2>
				<OnboardingFieldsCard service={service} />
			</section>

			<section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
				<h2 className="mb-3 font-semibold">Audit log</h2>
				<AuditLogTable entries={auditLog} />
			</section>
		</main>
	);
}
