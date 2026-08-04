import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { authClient } from "#/lib/auth-client";
import { useProviderProfileSummary } from "../profile-settings/use-profile-summary";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Textarea } from "#/components/ui/textarea";
import { useInbox } from "./use-inbox";
import type { Conversation, FellowServiceProvider, ProviderProfileContext } from "./types";

function initials(name: string) {
	return name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

export function ProfileContext({ context, isLoading, error, onRetry }: { context?: ProviderProfileContext; isLoading: boolean; error: unknown; onRetry: () => void }) {
	if (isLoading) return <aside className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground shadow-sm">Loading public profile context...</aside>;
	if (error) return <aside className="flex items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive shadow-sm"><span>Unable to load this public profile context.</span><Button type="button" size="sm" variant="outline" onClick={onRetry}>Retry</Button></aside>;
	if (!context) return null;
	const { provider, offerings, credentials } = context;
	return <aside className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
		<div>
			<p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Public profile</p>
			<h2 className="mt-1 font-semibold">{provider.displayName}</h2>
			<p className="text-sm text-muted-foreground">{[provider.specialization, provider.location].filter(Boolean).join(" · ") || "Service provider"}</p>
		</div>
		{provider.description ? <p className="text-sm leading-6 text-muted-foreground">{provider.description}</p> : null}
		<div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
			{provider.yearsOfExperience ? <span>{provider.yearsOfExperience}+ years of experience</span> : null}
			{provider.rating ? <span>Rating {provider.rating.toFixed(1)}</span> : null}
		</div>
		{offerings.length ? <div><h3 className="text-sm font-semibold">Services</h3><ul className="mt-2 space-y-2">{offerings.map((offering) => <li key={offering.id} className="text-sm"><span className="font-medium">{offering.name}</span><span className="ml-2 text-xs text-muted-foreground">{offering.durationMinutes} min · {offering.currency} {offering.price}</span>{offering.description ? <p className="text-xs text-muted-foreground">{offering.description}</p> : null}</li>)}</ul></div> : null}
		{credentials.length ? <div><h3 className="text-sm font-semibold">Training and credentials</h3><ul className="mt-2 space-y-2">{credentials.map((credential) => <li key={credential.id} className="text-sm"><span className="font-medium">{credential.title}</span><span className="ml-2 text-xs text-muted-foreground">{credential.issuerName}</span>{credential.description ? <p className="text-xs text-muted-foreground">{credential.description}</p> : null}</li>)}</ul></div> : null}
	</aside>;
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
				<Avatar>
					{conversation.participant.profilePhotoUrl ? <AvatarImage src={conversation.participant.profilePhotoUrl} alt="" /> : null}
					<AvatarFallback>{initials(conversation.participant.displayName)}</AvatarFallback>
				</Avatar>
				<div className="min-w-0">
					<h2 className="truncate font-semibold">{conversation.participant.displayName}</h2>
					<p className="truncate text-xs text-muted-foreground">{conversation.participant.specialization || conversation.participant.location || "Service provider"}</p>
				</div>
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

export function InboxListPage() {
	const { data: session } = authClient.useSession();
	const { data: profile } = useProviderProfileSummary(Boolean(session?.user));
	const navigate = useNavigate();
	const { data, isLoading, isFetching, error, refetch, openConversation } = useInbox(Boolean(session?.user));
	const [conversationError, setConversationError] = useState<unknown>();
	const handleSelect = async (providerId: string) => {
		setConversationError(undefined);
		try {
			const conversation = await openConversation.mutateAsync(providerId);
			await navigate({ to: "/osteopathy/inbox/$conversationId", params: { conversationId: conversation.id } });
		} catch (selectError) {
			setConversationError(selectError);
		}
	};

	if (!session?.user) return <main className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">Please sign in to use your inbox.</main>;

	return (
		<main className="space-y-4">
			<header>
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Inbox</p>
				<h1 className="mt-1 text-xl font-semibold">Fellow service providers</h1>
				<p className="mt-1 text-sm text-muted-foreground">Keep one-to-one conversations with your professional network.</p>
			</header>
			{profile ? <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 text-sm shadow-sm"><Avatar size="sm"><AvatarImage src={profile.profilePhotoUrl ?? undefined} alt="" /><AvatarFallback>{initials(profile.placeName || session.user.name || "You")}</AvatarFallback></Avatar><span><strong>{profile.placeName || session.user.name || "Your practice"}</strong><span className="ml-2 text-muted-foreground">Your profile</span></span></div> : null}
			{error ? <div className="flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"><span>{error instanceof Error ? error.message : "Unable to load inbox."}</span><Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>Retry</Button></div> : null}
			{isFetching && !isLoading ? <p className="text-xs text-muted-foreground">Updating inbox...</p> : null}
			<section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
				<div className="border-b border-border px-3 py-3 text-sm font-semibold">Conversations</div>
				{conversationError ? <div className="m-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{conversationError instanceof Error ? conversationError.message : "Unable to create or authorize this Conversation."}</div> : null}
				{isLoading ? <p className="p-4 text-sm text-muted-foreground">Loading conversations...</p> : data?.conversations.length ? data.conversations.map((conversation) => <FellowRow key={conversation.id} fellow={conversation.participant} selected={false} href={`/osteopathy/inbox/${conversation.id}`} />) : <p className="p-4 text-sm text-muted-foreground">No Conversations yet. Choose a fellow service provider to start one.</p>}
			</section>
			{data?.fellows.length ? <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
				<div className="border-b border-border px-3 py-3 text-sm font-semibold">Start a Conversation</div>
				{data.fellows.filter((fellow) => !data.conversations.some((conversation) => conversation.participant.id === fellow.id)).map((fellow) => <FellowRow key={fellow.id} fellow={fellow} selected={false} onSelect={() => void handleSelect(fellow.id)} />)}
			</section> : null}
		</main>
	);
}

export function InboxConversationPage({ conversationId }: { conversationId: string }) {
	const { data: session } = authClient.useSession();
	const navigate = useNavigate();
	const { data, isLoading, error, sendMessage, providerProfile, transportError, transportStatus } = useInbox(Boolean(session?.user), undefined, undefined, conversationId, true);
	const conversation = useMemo(() => data?.conversations.find((item) => item.id === conversationId), [conversationId, data?.conversations]);

	if (!session?.user) return <main className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">Please sign in to use your inbox.</main>;
	if (isLoading) return <main className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">Loading Conversation...</main>;
	if (error || !conversation) return <main className="space-y-4"><Button type="button" variant="outline" onClick={() => void navigate({ to: "/osteopathy/inbox" })}>Back to Inbox</Button><div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error instanceof Error ? error.message : "Conversation not found."}</div></main>;

	return <main className="space-y-4">
		<Button type="button" variant="outline" onClick={() => void navigate({ to: "/osteopathy/inbox" })}>Back to Inbox</Button>
		{transportError ? <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"><span>{transportError}</span><span className="ml-2 text-xs">{transportStatus === "reconnecting" ? "Reconnecting..." : "Connection unavailable"}</span></div> : null}
		<ProfileContext context={providerProfile.data} isLoading={providerProfile.isLoading} error={providerProfile.error} onRetry={() => void providerProfile.refetch()} />
		<ConversationView conversation={conversation} currentUserId={session.user.id} isSending={sendMessage.isPending} onSend={async (body) => { await sendMessage.mutateAsync({ conversationId: conversation.id, body }); }} />
	</main>;
}
