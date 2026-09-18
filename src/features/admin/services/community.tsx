import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "#/components/ui/alert-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Label } from "#/components/ui/label";
import { Textarea } from "#/components/ui/textarea";
import { toast } from "#/components/ui/toast";
import {
	listCommunityMembersFn,
	listCommunityMessagesFn,
	muteCommunityMemberFn,
	reinstateCommunityMemberFn,
	removeCommunityMemberFn,
	removeCommunityMessageFn,
} from "./functions";
import type { AdminCommunityMember, AdminCommunityMessage } from "./community.server";

function formatDateTime(value: Date | null | undefined) {
	if (!value) return "—";
	return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function statusBadgeVariant(status: AdminCommunityMember["status"]): "default" | "secondary" | "outline" | "destructive" {
	if (status === "active") return "default";
	if (status === "muted") return "secondary";
	if (status === "removed") return "destructive";
	return "outline"; // left
}

function ReasonDialog({
	open,
	title,
	description,
	confirmLabel,
	pending,
	onCancel,
	onConfirm,
	destructive,
}: {
	open: boolean;
	title: string;
	description: string;
	confirmLabel: string;
	pending: boolean;
	onCancel: () => void;
	onConfirm: (reason: string) => void;
	destructive?: boolean;
}) {
	const [reason, setReason] = useState("");
	return (
		<AlertDialog open={open} onOpenChange={(next) => { if (!next && !pending) { setReason(""); onCancel(); } }}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>{title}</AlertDialogTitle>
					<AlertDialogDescription>{description}</AlertDialogDescription>
				</AlertDialogHeader>
				<div className="space-y-1.5">
					<Label htmlFor="moderation-reason">Reason (optional)</Label>
					<Textarea id="moderation-reason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Why is this action being taken?" />
				</div>
				<AlertDialogFooter>
					<AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
					<AlertDialogAction variant={destructive ? "destructive" : "default"} disabled={pending} onClick={() => onConfirm(reason)}>
						{pending ? "Working…" : confirmLabel}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}

function MemberRow({ member, onChanged }: { member: AdminCommunityMember; onChanged: () => void }) {
	const [dialog, setDialog] = useState<"mute" | "remove" | "reinstate" | null>(null);
	const muteFn = useServerFn(muteCommunityMemberFn);
	const removeFn = useServerFn(removeCommunityMemberFn);
	const reinstateFn = useServerFn(reinstateCommunityMemberFn);

	const label = member.providerUsername || member.userName || member.userEmail || member.userId;

	const muteMutation = useMutation({
		mutationFn: (reason: string) => muteFn({ data: { membershipId: member.membershipId, reason: reason || undefined } }),
		onSuccess: () => { setDialog(null); onChanged(); toast.add({ title: `Muted ${label}`, type: "success" }); },
		onError: (error) => toast.add({ title: "Could not mute provider", description: error instanceof Error ? error.message : undefined, type: "error" }),
	});
	const removeMutation = useMutation({
		mutationFn: (reason: string) => removeFn({ data: { membershipId: member.membershipId, reason: reason || undefined } }),
		onSuccess: () => { setDialog(null); onChanged(); toast.add({ title: `Removed ${label}`, type: "success" }); },
		onError: (error) => toast.add({ title: "Could not remove provider", description: error instanceof Error ? error.message : undefined, type: "error" }),
	});
	const reinstateMutation = useMutation({
		mutationFn: (reason: string) => reinstateFn({ data: { membershipId: member.membershipId, reason: reason || undefined } }),
		onSuccess: () => { setDialog(null); onChanged(); toast.add({ title: `Reinstated ${label}`, type: "success" }); },
		onError: (error) => toast.add({ title: "Could not reinstate provider", description: error instanceof Error ? error.message : undefined, type: "error" }),
	});

	return (
		<li className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background p-3">
			<div className="min-w-0">
				<p className="text-sm font-medium">{label}</p>
				<p className="text-xs text-muted-foreground">{member.userEmail ?? member.userId} · updated {formatDateTime(member.updatedAt)}</p>
			</div>
			<div className="flex items-center gap-2">
				<Badge variant={statusBadgeVariant(member.status)}>{member.status}</Badge>
				{member.status === "active" ? (
					<>
						<Button type="button" size="sm" variant="outline" onClick={() => setDialog("mute")}>Mute</Button>
						<Button type="button" size="sm" variant="destructive" onClick={() => setDialog("remove")}>Remove</Button>
					</>
				) : null}
				{member.status === "muted" ? (
					<>
						<Button type="button" size="sm" variant="destructive" onClick={() => setDialog("remove")}>Remove</Button>
						<Button type="button" size="sm" onClick={() => setDialog("reinstate")}>Reinstate</Button>
					</>
				) : null}
				{member.status === "removed" ? (
					<Button type="button" size="sm" onClick={() => setDialog("reinstate")}>Reinstate</Button>
				) : null}
			</div>

			<ReasonDialog
				open={dialog === "mute"}
				title={`Mute ${label}?`}
				description="They stay a visible member who can read the room, but can't post until reinstated."
				confirmLabel="Mute"
				pending={muteMutation.isPending}
				onCancel={() => setDialog(null)}
				onConfirm={(reason) => muteMutation.mutate(reason)}
			/>
			<ReasonDialog
				open={dialog === "remove"}
				title={`Remove ${label} from this community room?`}
				description="Functionally the same as them leaving voluntarily, but recorded as an admin action. They can be reinstated later."
				confirmLabel="Remove"
				destructive
				pending={removeMutation.isPending}
				onCancel={() => setDialog(null)}
				onConfirm={(reason) => removeMutation.mutate(reason)}
			/>
			<ReasonDialog
				open={dialog === "reinstate"}
				title={`Reinstate ${label}?`}
				description="Restores them to an active member of this community room."
				confirmLabel="Reinstate"
				pending={reinstateMutation.isPending}
				onCancel={() => setDialog(null)}
				onConfirm={(reason) => reinstateMutation.mutate(reason)}
			/>
		</li>
	);
}

function MessageRow({ message, onChanged }: { message: AdminCommunityMessage; onChanged: () => void }) {
	const [open, setOpen] = useState(false);
	const removeFn = useServerFn(removeCommunityMessageFn);

	const mutation = useMutation({
		mutationFn: (reason: string) => removeFn({ data: { messageId: message.id, reason: reason || undefined } }),
		onSuccess: () => { setOpen(false); onChanged(); toast.add({ title: "Message removed", type: "success" }); },
		onError: (error) => toast.add({ title: "Could not remove message", description: error instanceof Error ? error.message : undefined, type: "error" }),
	});

	return (
		<li className="rounded-lg border border-border bg-background p-3">
			<div className="flex flex-wrap items-start justify-between gap-2">
				<div className="min-w-0">
					<p className="text-xs text-muted-foreground">{message.senderName ?? message.senderId} · {formatDateTime(message.createdAt)}</p>
					<p className="mt-1 text-sm">{message.body}</p>
				</div>
				<Button type="button" size="sm" variant="destructive" onClick={() => setOpen(true)}>Remove</Button>
			</div>
			<ReasonDialog
				open={open}
				title="Remove this message?"
				description="The message is hidden from the community room immediately. This can't be undone."
				confirmLabel="Remove message"
				destructive
				pending={mutation.isPending}
				onCancel={() => setOpen(false)}
				onConfirm={(reason) => mutation.mutate(reason)}
			/>
		</li>
	);
}

export function CommunityModerationCard({ serviceId }: { serviceId: string }) {
	const listMembers = useServerFn(listCommunityMembersFn);
	const listMessages = useServerFn(listCommunityMessagesFn);
	const queryClient = useQueryClient();

	const membersQuery = useQuery({
		queryKey: ["admin", "service", serviceId, "community", "members"],
		queryFn: () => listMembers({ data: { serviceId } }),
	});
	const messagesQuery = useQuery({
		queryKey: ["admin", "service", serviceId, "community", "messages"],
		queryFn: () => listMessages({ data: { serviceId } }),
	});

	const onChanged = () => {
		void queryClient.invalidateQueries({ queryKey: ["admin", "service", serviceId, "community"] });
	};

	return (
		<div className="grid gap-5 lg:grid-cols-2">
			<div>
				<h3 className="mb-2 text-sm font-semibold text-muted-foreground">Members</h3>
				{membersQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading members…</p> : null}
				{membersQuery.error ? <p className="text-sm text-destructive">Unable to load members.</p> : null}
				{membersQuery.data && membersQuery.data.length === 0 ? <p className="text-sm text-muted-foreground">No providers have joined this community room yet.</p> : null}
				{membersQuery.data && membersQuery.data.length > 0 ? (
					<ul className="space-y-2">
						{membersQuery.data.map((member) => <MemberRow key={member.membershipId} member={member} onChanged={onChanged} />)}
					</ul>
				) : null}
			</div>
			<div>
				<h3 className="mb-2 text-sm font-semibold text-muted-foreground">Recent messages</h3>
				{messagesQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading messages…</p> : null}
				{messagesQuery.error ? <p className="text-sm text-destructive">Unable to load messages.</p> : null}
				{messagesQuery.data && messagesQuery.data.length === 0 ? <p className="text-sm text-muted-foreground">No messages yet.</p> : null}
				{messagesQuery.data && messagesQuery.data.length > 0 ? (
					<ul className="max-h-96 space-y-2 overflow-y-auto">
						{messagesQuery.data.map((message) => <MessageRow key={message.id} message={message} onChanged={onChanged} />)}
					</ul>
				) : null}
			</div>
		</div>
	);
}
