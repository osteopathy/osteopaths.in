import { useState } from "react";
import { authClient } from "#/lib/auth-client";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Textarea } from "#/components/ui/textarea";
import { useProviderServiceParam } from "../use-provider-service-param";
import { useCommunity } from "./use-community";
import type { CommunityMessage } from "./types";

function initials(name: string) {
	return name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "?";
}

function formatTime(value: string) {
	return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function MessageRow({ message, currentUserId }: { message: CommunityMessage; currentUserId?: string }) {
	const own = message.senderId === currentUserId;
	return (
		<div className={`flex gap-2 ${own ? "flex-row-reverse" : ""}`}>
			<Avatar size="sm">
				<AvatarFallback>{initials(message.senderName || "?")}</AvatarFallback>
			</Avatar>
			<div className={`max-w-[80%] ${own ? "text-right" : ""}`}>
				<p className="text-xs text-muted-foreground">{message.senderName || "A provider"} · {formatTime(message.createdAt)}</p>
				<p className={`mt-0.5 inline-block rounded-2xl px-3 py-2 text-sm ${own ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{message.body}</p>
			</div>
		</div>
	);
}

export function CommunityRoomPage() {
	const service = useProviderServiceParam();
	const { data: session } = authClient.useSession();
	const enabled = Boolean(session?.user);
	const { membershipQuery, messagesQuery, sendMessage, leave, rejoin, transportError, transportStatus } = useCommunity(service, enabled);
	const [body, setBody] = useState("");

	if (!session?.user) return <main className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">Please sign in to use your Service's community room.</main>;
	if (membershipQuery.isLoading) return <main className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">Loading community room...</main>;
	if (membershipQuery.error) return <main className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">Unable to load this community room.</main>;

	const membership = membershipQuery.data;
	const status = membership?.status ?? "left";

	const submit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const message = body.trim();
		if (!message) return;
		await sendMessage.mutateAsync(message);
		setBody("");
	};

	return (
		<main className="space-y-4">
			<header>
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Community</p>
				<h1 className="mt-1 text-xl font-semibold">This Service's community room</h1>
				<p className="mt-1 text-sm text-muted-foreground">One shared room for every provider approved into this Service.</p>
			</header>

			{status === "removed" ? (
				<div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
					An admin has removed you from this community room. Contact platform support if you believe this is a mistake.
				</div>
			) : status === "muted" ? (
				<div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">
					An admin has muted you in this room — you can read messages but can't post.
				</div>
			) : status === "left" ? (
				<div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 text-sm">
					<span>You've left this community room.</span>
					<Button type="button" size="sm" onClick={() => rejoin.mutate()} disabled={rejoin.isPending}>
						{rejoin.isPending ? "Rejoining…" : "Rejoin"}
					</Button>
				</div>
			) : null}

			{transportError ? <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"><span>{transportError}</span><span className="ml-2 text-xs">{transportStatus === "reconnecting" ? "Reconnecting..." : "Connection unavailable"}</span></div> : null}

			{(status === "active" || status === "muted") ? (
				<section className="flex min-h-[28rem] flex-col rounded-2xl border border-border bg-card shadow-sm lg:min-h-[36rem]">
					<div className="flex-1 space-y-3 overflow-y-auto p-4">
						{messagesQuery.isLoading ? (
							<p className="py-10 text-center text-sm text-muted-foreground">Loading messages...</p>
						) : messagesQuery.data?.length ? (
							messagesQuery.data.map((message) => (
								<MessageRow key={message.id || message.clientMessageId || `${message.senderId}-${message.createdAt}`} message={message} currentUserId={session.user.id} />
							))
						) : (
							<p className="py-10 text-center text-sm text-muted-foreground">No messages yet. Start the conversation.</p>
						)}
					</div>
					<form onSubmit={(event) => void submit(event)} className="border-t border-border p-3">
						<div className="flex items-end gap-2">
							<Textarea
								value={body}
								onChange={(event) => setBody(event.target.value)}
								placeholder={status === "muted" ? "You're muted and can't post right now." : "Write a message..."}
								rows={2}
								aria-label="Message"
								disabled={status === "muted"}
							/>
							<Button type="submit" disabled={status === "muted" || !body.trim() || sendMessage.isPending}>{sendMessage.isPending ? "Sending..." : "Send"}</Button>
						</div>
					</form>
				</section>
			) : null}

			{status === "active" ? (
				<div className="text-right">
					<Button type="button" variant="ghost" size="sm" onClick={() => leave.mutate()} disabled={leave.isPending}>
						{leave.isPending ? "Leaving…" : "Leave community room"}
					</Button>
				</div>
			) : null}
		</main>
	);
}
