import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { authClient } from "#/lib/auth-client";
import { useProviderProfileSummary } from "../profile-settings/use-profile-summary";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Textarea } from "#/components/ui/textarea";
import { useInbox } from "./use-inbox";
import type { Conversation, FellowServiceProvider } from "./types";
import { useProviderServiceParam } from "../use-provider-service-param";

function initials(name: string) {
	return name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

function OwnProfileCompact({ profile, fallbackName }: { profile?: { username: string; profilePhotoUrl?: string | null; placeName?: string | null }; fallbackName: string }) {
	if (!profile) return null;
	const displayName = profile.placeName || fallbackName;
	return <Link to="/$service" params={{ service: profile.username }} className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm shadow-sm transition-colors hover:bg-muted">
		<Avatar size="sm">
			{profile.profilePhotoUrl ? <AvatarImage src={profile.profilePhotoUrl} alt="" /> : null}
			<AvatarFallback>{initials(displayName)}</AvatarFallback>
		</Avatar>
		<span className="min-w-0">
			<strong className="block truncate">{displayName}</strong>
			<span className="block text-xs text-muted-foreground">Your profile</span>
		</span>
	</Link>;
}

export function FellowRow({ fellow, selected, onSelect, href }: { fellow: FellowServiceProvider; selected: boolean; onSelect?: () => void; href?: string }) {
	const className = `flex min-h-16 w-full items-center gap-3 border-b border-border px-3 py-3 text-left transition-colors hover:bg-muted ${selected ? "bg-muted" : ""}`;
	const content = (
		<>
			<Avatar size="default">
				{fellow.profilePhotoUrl ? <AvatarImage src={fellow.profilePhotoUrl} alt="" /> : null}
				<AvatarFallback>{initials(fellow.displayName)}</AvatarFallback>
			</Avatar>
			<span className="min-w-0 flex-1">
				<span className="flex items-center justify-between gap-2">
					<strong className="truncate text-sm">{fellow.displayName}</strong>
					{fellow.unreadCount ? <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">{fellow.unreadCount}</span> : null}
				</span>
				<span className="block truncate text-xs text-muted-foreground">{fellow.lastMessagePreview || fellow.specialization || "Service provider"}</span>
			</span>
		</>
	);
	if (href) return <Link to={href} className={className}>{content}</Link>;
	return <button type="button" onClick={onSelect} className={className}>{content}</button>;
}

export function ConversationView({ conversation, currentUserId, onSend, isSending }: { conversation: Conversation; currentUserId?: string; onSend: (body: string) => Promise<void>; isSending: boolean }) {
	const [body, setBody] = useState("");
	const submit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const message = body.trim();
		if (!message) return;
		await onSend(message);
		setBody("");
	};

	return (
		<section className="flex min-h-[28rem] flex-col rounded-2xl border border-border bg-card shadow-sm lg:min-h-[36rem]">
			<header className="flex items-center gap-3 border-b border-border p-4">
				<Link to="/$service" params={{ service: conversation.participant.username ?? "" }} className="flex min-w-0 items-center gap-3 rounded-lg p-1 transition-colors hover:bg-muted">
					<Avatar>
						{conversation.participant.profilePhotoUrl ? <AvatarImage src={conversation.participant.profilePhotoUrl} alt="" /> : null}
						<AvatarFallback>{initials(conversation.participant.displayName)}</AvatarFallback>
					</Avatar>
					<div className="min-w-0">
						<h2 className="truncate font-semibold">{conversation.participant.displayName}</h2>
						<p className="truncate text-xs text-muted-foreground">View public profile</p>
					</div>
				</Link>
			</header>
			<div className="flex-1 space-y-3 overflow-y-auto p-4">
				{conversation.messages.length ? conversation.messages.map((message) => (
					<div key={message.id || message.clientMessageId || `${message.senderId}-${message.createdAt}`} className={`flex ${message.senderId === currentUserId ? "justify-end" : "justify-start"}`}>
						<p className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${message.senderId === currentUserId ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{message.body}</p>
					</div>
				)) : <p className="py-10 text-center text-sm text-muted-foreground">No messages yet. Start the conversation.</p>}
			</div>
			<form onSubmit={(event) => void submit(event)} className="border-t border-border p-3">
				<div className="flex items-end gap-2">
					<Textarea value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write a message..." rows={2} aria-label="Message" />
					<Button type="submit" disabled={!body.trim() || isSending}>{isSending ? "Sending..." : "Send"}</Button>
				</div>
			</form>
		</section>
	);
}

function CommunityChatRow({ service }: { service: string }) {
	return (
		<Link to="/$service/community" params={{ service }} className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm transition-colors hover:bg-muted">
			<span className="min-w-0 flex-1">
				<strong className="block text-sm">Community chat</strong>
				<span className="block text-xs text-muted-foreground">The group chat for every provider in this Service.</span>
			</span>
		</Link>
	);
}

export function InboxListPage() {
	const service = useProviderServiceParam();
	const { data: session } = authClient.useSession();
	const { data: profile } = useProviderProfileSummary(Boolean(session?.user));
	const { data, isLoading, isFetching, error, refetch } = useInbox(service, Boolean(session?.user));
	if (!session?.user) return <main className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">Please sign in to use your inbox.</main>;

	return (
		<main className="space-y-4">
			<header>
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Inbox</p>
				<h1 className="mt-1 text-xl font-semibold">Fellow service providers</h1>
				<p className="mt-1 text-sm text-muted-foreground">Keep one-to-one conversations with your professional network.</p>
			</header>
			<OwnProfileCompact profile={profile} fallbackName={session.user.name || "Your practice"} />
			{profile && profile.status !== "pending" ? <CommunityChatRow service={service} /> : null}
			{error ? <div className="flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"><span>{error instanceof Error ? error.message : "Unable to load inbox."}</span><Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>Retry</Button></div> : null}
			{isFetching && !isLoading ? <p className="text-xs text-muted-foreground">Updating inbox...</p> : null}
			<section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
				<div className="border-b border-border px-3 py-3 text-sm font-semibold">Conversations</div>
				{isLoading ? <p className="p-4 text-sm text-muted-foreground">Loading conversations...</p> : data?.conversations.length ? data.conversations.map((conversation) => <FellowRow key={conversation.id} fellow={conversation.participant} selected={false} href={`/${service}/inbox/${conversation.id}`} />) : <p className="p-4 text-sm text-muted-foreground">No Conversations yet. Choose a fellow service provider to start one.</p>}
			</section>
		</main>
	);
}

export function InboxConversationPage({ conversationId }: { conversationId: string }) {
	const service = useProviderServiceParam();
	const { data: session } = authClient.useSession();
	const navigate = useNavigate();
	const { data, isLoading, error, history, sendMessage, transportError, transportStatus } = useInbox(service, Boolean(session?.user), undefined, conversationId, true);
	const { data: profile } = useProviderProfileSummary(Boolean(session?.user));
	const conversationSummary = useMemo(() => data?.conversations.find((item) => item.id === conversationId), [conversationId, data?.conversations]);
	const conversation = conversationSummary ? { ...conversationSummary, messages: history.data ?? [] } : undefined;

	if (!session?.user) return <main className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">Please sign in to use your inbox.</main>;
	if (isLoading || (conversationSummary && history.isLoading)) return <main className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">Loading Conversation...</main>;
	if (error || history.error || !conversation) return <main className="space-y-4"><Button type="button" variant="outline" onClick={() => void navigate({ to: "/$service/inbox", params: { service } })}>Back to Inbox</Button><div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error instanceof Error ? error.message : history.error instanceof Error ? history.error.message : "Conversation not found."}</div></main>;

	return <main className="space-y-4">
		<Button type="button" variant="outline" onClick={() => void navigate({ to: "/$service/inbox", params: { service } })}>Back to Inbox</Button>
		<OwnProfileCompact profile={profile} fallbackName={session.user.name || "Your practice"} />
		{transportError ? <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"><span>{transportError}</span><span className="ml-2 text-xs">{transportStatus === "reconnecting" ? "Reconnecting..." : "Connection unavailable"}</span></div> : null}
		<ConversationView conversation={conversation} currentUserId={session.user.id} isSending={sendMessage.isPending} onSend={async (body) => { await sendMessage.mutateAsync({ conversationId: conversation.id, body }); }} />
	</main>;
}
