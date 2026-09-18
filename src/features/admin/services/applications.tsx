import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "#/components/ui/alert-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Label } from "#/components/ui/label";
import { Textarea } from "#/components/ui/textarea";
import { toast } from "#/components/ui/toast";
import { approveApplicationFn, listServiceApplicationsFn, rejectApplicationFn } from "./functions";
import type { AdminApplicationRow } from "./applications.server";

function formatDateTime(value: Date | null | undefined) {
	if (!value) return "—";
	return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

const STATUS_TABS = [
	{ value: "pending" as const, label: "Pending" },
	{ value: "under-review" as const, label: "Under review" },
	{ value: "approved" as const, label: "Approved" },
	{ value: "rejected" as const, label: "Rejected" },
];

function statusBadgeVariant(status: AdminApplicationRow["status"]): "default" | "secondary" | "outline" | "destructive" {
	if (status === "approved") return "default";
	if (status === "rejected") return "destructive";
	if (status === "under-review") return "secondary";
	return "outline";
}

function ApplicationDetail({ application }: { application: AdminApplicationRow }) {
	const offerings = application.servicesOffered ?? [];
	const credentials = application.credentials ?? [];
	return (
		<div className="mt-2 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
			<p>Email: {application.email}</p>
			<p>Phone: {application.phone}</p>
			<p>Years of experience: {application.yearsOfExperience ?? "—"}</p>
			<p>
				Location: {[application.clinicCity, application.clinicState, application.clinicCountry].filter(Boolean).join(", ") || "—"}
			</p>
			{application.description ? <p className="sm:col-span-2">Bio: {application.description}</p> : null}
			{offerings.length > 0 ? (
				<p className="sm:col-span-2">
					Services offered: {offerings.map((offering) => offering.name).join(", ")}
				</p>
			) : null}
			{credentials.length > 0 ? (
				<p className="sm:col-span-2">
					Credentials: {credentials.map((credential) => credential.title).join(", ")}
				</p>
			) : null}
		</div>
	);
}

function ApplicationRow({
	application,
	onChanged,
}: {
	application: AdminApplicationRow;
	onChanged: () => void;
}) {
	const [expanded, setExpanded] = useState(false);
	const [rejectOpen, setRejectOpen] = useState(false);
	const [rejectReason, setRejectReason] = useState("");
	const approveFn = useServerFn(approveApplicationFn);
	const rejectFn = useServerFn(rejectApplicationFn);

	const approveMutation = useMutation({
		mutationFn: () => approveFn({ data: { applicationId: application.id } }),
		onSuccess: () => {
			onChanged();
			toast.add({ title: `Approved ${application.fullName}`, type: "success" });
		},
		onError: (error) => {
			toast.add({ title: "Could not approve application", description: error instanceof Error ? error.message : "Please try again.", type: "error" });
		},
	});

	const rejectMutation = useMutation({
		mutationFn: () => rejectFn({ data: { applicationId: application.id, reviewNotes: rejectReason } }),
		onSuccess: () => {
			setRejectOpen(false);
			setRejectReason("");
			onChanged();
			toast.add({ title: `Rejected ${application.fullName}`, type: "success" });
		},
		onError: (error) => {
			toast.add({ title: "Could not reject application", description: error instanceof Error ? error.message : "Please try again.", type: "error" });
		},
	});

	const canReview = application.status === "pending" || application.status === "under-review";

	return (
		<li className="rounded-lg border border-border bg-background p-3">
			<div className="flex flex-wrap items-start justify-between gap-2">
				<div className="min-w-0">
					<button type="button" className="text-left text-sm font-medium hover:underline" onClick={() => setExpanded((prev) => !prev)}>
						{application.fullName || application.applicantName || "Applicant"}
					</button>
					<p className="text-xs text-muted-foreground">
						{application.applicantEmail ?? application.email} · applied {formatDateTime(application.createdAt)}
					</p>
				</div>
				<Badge variant={statusBadgeVariant(application.status)}>{application.status}</Badge>
			</div>

			{expanded ? <ApplicationDetail application={application} /> : null}

			{application.reviewNotes ? (
				<p className="mt-2 text-xs text-muted-foreground">Review notes: {application.reviewNotes}</p>
			) : null}

			{canReview ? (
				<div className="mt-3 flex flex-wrap gap-2">
					<Button type="button" size="sm" disabled={approveMutation.isPending} onClick={() => approveMutation.mutate()}>
						{approveMutation.isPending ? "Approving…" : "Approve"}
					</Button>
					<Button type="button" size="sm" variant="destructive" disabled={rejectMutation.isPending} onClick={() => setRejectOpen(true)}>
						Reject
					</Button>
				</div>
			) : null}

			<AlertDialog open={rejectOpen} onOpenChange={(open) => { if (!open && !rejectMutation.isPending) setRejectOpen(open); }}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Reject {application.fullName || "this application"}?</AlertDialogTitle>
						<AlertDialogDescription>No provider profile is created. The applicant is not notified automatically.</AlertDialogDescription>
					</AlertDialogHeader>
					<div className="space-y-1.5">
						<Label htmlFor={`reject-reason-${application.id}`}>Reason</Label>
						<Textarea
							id={`reject-reason-${application.id}`}
							required
							value={rejectReason}
							onChange={(event) => setRejectReason(event.target.value)}
							placeholder="Why is this application being rejected?"
						/>
					</div>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={rejectMutation.isPending}>Cancel</AlertDialogCancel>
						<AlertDialogAction
							variant="destructive"
							disabled={rejectMutation.isPending || !rejectReason.trim()}
							onClick={() => rejectMutation.mutate()}
						>
							{rejectMutation.isPending ? "Rejecting…" : "Reject application"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</li>
	);
}

export function ApplicationsCard({ serviceId }: { serviceId: string }) {
	const [status, setStatus] = useState<(typeof STATUS_TABS)[number]["value"]>("pending");
	const listApplications = useServerFn(listServiceApplicationsFn);
	const queryClient = useQueryClient();

	const { data, isLoading, error } = useQuery({
		queryKey: ["admin", "service", serviceId, "applications", status],
		queryFn: () => listApplications({ data: { serviceId, statuses: [status] } }),
	});

	const onChanged = () => {
		void queryClient.invalidateQueries({ queryKey: ["admin", "service", serviceId, "applications"] });
		void queryClient.invalidateQueries({ queryKey: ["admin", "service", serviceId] });
		void queryClient.invalidateQueries({ queryKey: ["admin", "services"] });
	};

	return (
		<div className="space-y-3">
			<div className="flex flex-wrap gap-2">
				{STATUS_TABS.map((tab) => (
					<Button
						key={tab.value}
						type="button"
						size="sm"
						variant={tab.value === status ? "default" : "outline"}
						onClick={() => setStatus(tab.value)}
					>
						{tab.label}
					</Button>
				))}
			</div>

			{isLoading ? <p className="text-sm text-muted-foreground">Loading applications…</p> : null}
			{error ? <p className="text-sm text-destructive">Unable to load applications.</p> : null}

			{data && data.length === 0 ? (
				<p className="text-sm text-muted-foreground">No {STATUS_TABS.find((tab) => tab.value === status)?.label.toLowerCase()} applications.</p>
			) : null}

			{data && data.length > 0 ? (
				<ul className="space-y-2">
					{data.map((application) => (
						<ApplicationRow key={application.id} application={application} onChanged={onChanged} />
					))}
				</ul>
			) : null}
		</div>
	);
}
