import { useEffect, useMemo, useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { NOTIFICATIONS, SCOPE_LABELS, VARIABLE_EXAMPLES, fillExamples, type Audience, type Notification, type Readiness, type Tier } from "./data";
import { NOTES_STORAGE_KEY, VIEW_STORAGE_KEY, MAX_NOTE_LENGTH, defaultView, normalizeNotes, normalizeView, withNote, type Notes, type View } from "./storage";
import {
	countsFor,
	defaultSelection,
	emailExport,
	jsonExport,
	normalizeSelection,
	whatsappExport,
	type Choice,
	type Selection,
} from "./export";

const STORAGE_KEY = "carepath:notifications-plan:v1";

const AUDIENCES: Array<{ value: Audience | "all"; label: string }> = [
	{ value: "all", label: "Everyone" },
	{ value: "patient", label: "Patients" },
	{ value: "provider", label: "Providers" },
	{ value: "admin", label: "Admin" },
];

const AUDIENCE_HEADINGS: Record<Audience, string> = {
	patient: "To the patient",
	provider: "To the provider",
	admin: "To the admin team",
};

const TIER_LABELS: Record<Tier, string> = { must: "Must have", should: "Should have", later: "Later" };
const TIER_ORDER: Record<Tier, number> = { must: 0, should: 1, later: 2 };

const READINESS: Record<Readiness, { label: string; className: string }> = {
	ready: { label: "Ready to build", className: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300" },
	"needs-job": { label: "Needs a scheduled job", className: "bg-amber-500/15 text-amber-800 dark:text-amber-300" },
	"needs-feature": { label: "Needs a feature first", className: "bg-rose-500/15 text-rose-800 dark:text-rose-300" },
	conditional: { label: "Only if payments are on", className: "bg-sky-500/15 text-sky-800 dark:text-sky-300" },
};

/** Reads one saved value from this browser, or null when there is none or storage is blocked. */
function readSaved(key: string): unknown {
	try {
		return JSON.parse(window.localStorage.getItem(key) ?? "null");
	} catch {
		return null;
	}
}

function writeSaved(key: string, value: unknown) {
	try {
		window.localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// storage can be blocked (private window); the page still works for this visit
	}
}

/** Shows `{{variables}}` as chips so it is clear which parts change per message. */
function Highlighted({ text }: { text: string }) {
	return (
		<>
			{text.split(/(\{\{\w+\}\})/g).map((part, index) =>
				/^\{\{\w+\}\}$/.test(part) ? (
					<span key={index} className="rounded bg-primary/10 px-1 font-mono text-[0.85em] text-primary">
						{part}
					</span>
				) : (
					<span key={index}>{part}</span>
				),
			)}
		</>
	);
}

function MessageText({ text, examples }: { text: string; examples: boolean }) {
	return <p className="whitespace-pre-wrap text-sm leading-relaxed">{examples ? fillExamples(text) : <Highlighted text={text} />}</p>;
}

function ChannelToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
	return (
		<label className="flex items-center gap-2 text-sm">
			<input type="checkbox" className="size-4" checked={checked} onChange={(event) => onChange(event.target.checked)} />
			{label}
		</label>
	);
}

function NotificationCard({
	notification,
	choice,
	examples,
	open,
	onOpenChange,
	onChoice,
	onCopy,
	copied,
	note,
	onNote,
}: {
	notification: Notification;
	choice: Choice;
	examples: boolean;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onChoice: (patch: Partial<Choice>) => void;
	onCopy: (key: string, text: string) => void;
	copied: string | null;
	note: string;
	onNote: (text: string) => void;
}) {
	const readiness = READINESS[notification.readiness];
	const whatsappKey = `${notification.id}:whatsapp`;
	const emailKey = `${notification.id}:email`;
	return (
		<article className={`rounded-2xl border bg-card p-4 shadow-sm ${choice.included ? "border-primary/40" : "border-border"}`}>
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="min-w-0">
					<h3 className="text-base font-semibold">{notification.title}</h3>
					<p className="mt-1 text-sm text-muted-foreground">{notification.trigger}</p>
				</div>
				<div className="flex flex-wrap gap-1.5">
					{note ? <Badge variant="secondary">Has notes</Badge> : null}
					<Badge variant="outline" title={SCOPE_LABELS[notification.scope].hint}>
						{SCOPE_LABELS[notification.scope].label}
					</Badge>
					<Badge variant="outline">{TIER_LABELS[notification.tier]}</Badge>
					<Badge variant="secondary" className={readiness.className}>{readiness.label}</Badge>
				</div>
			</div>

			<div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-3">
				<ChannelToggle label="In the first release" checked={choice.included} onChange={(included) => onChoice({ included })} />
				<ChannelToggle label="WhatsApp" checked={choice.whatsapp} onChange={(whatsapp) => onChoice({ whatsapp })} />
				<ChannelToggle label="Email" checked={choice.email} onChange={(email) => onChoice({ email })} />
			</div>

			<details className="mt-3" open={open} onToggle={(event) => onOpenChange(event.currentTarget.open)}>
				<summary className="cursor-pointer text-sm font-medium underline-offset-4 hover:underline">Messages and where it fires</summary>
				<div className="mt-3 grid gap-3 md:grid-cols-2">
					<section className={`rounded-xl border border-border p-3 ${choice.whatsapp ? "" : "opacity-50"}`}>
						<div className="flex items-center justify-between gap-2">
							<p className="text-sm font-semibold">WhatsApp</p>
							<Badge variant="outline">{notification.whatsapp.category} template</Badge>
						</div>
						<div className="mt-2">
							<MessageText text={notification.whatsapp.body} examples={examples} />
						</div>
						<Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => onCopy(whatsappKey, notification.whatsapp.body)}>
							{copied === whatsappKey ? "Copied" : "Copy text"}
						</Button>
					</section>
					<section className={`rounded-xl border border-border p-3 ${choice.email ? "" : "opacity-50"}`}>
						<p className="text-sm font-semibold">Email</p>
						<p className="mt-2 text-sm font-medium">
							<span className="text-muted-foreground">Subject: </span>
							{examples ? fillExamples(notification.email.subject) : <Highlighted text={notification.email.subject} />}
						</p>
						<div className="mt-2">
							<MessageText text={notification.email.body} examples={examples} />
						</div>
						<Button
							type="button"
							variant="outline"
							size="sm"
							className="mt-3"
							onClick={() => onCopy(emailKey, `Subject: ${notification.email.subject}\n\n${notification.email.body}`)}
						>
							{copied === emailKey ? "Copied" : "Copy subject and text"}
						</Button>
					</section>
				</div>
				<div className="mt-3">
					<label htmlFor={`note-${notification.id}`} className="text-sm font-medium">
						Your notes
					</label>
					<textarea
						id={`note-${notification.id}`}
						className="mt-1 min-h-16 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
						placeholder="Anything to change, check or decide. Saved in this browser and included in the JSON export."
						maxLength={MAX_NOTE_LENGTH}
						value={note}
						onChange={(event) => onNote(event.target.value)}
					/>
				</div>
				<dl className="mt-3 space-y-1 text-sm">
					<div className="flex flex-wrap gap-x-2">
						<dt className="font-medium">Where it fires:</dt>
						<dd className="text-muted-foreground">{notification.implementation}</dd>
					</div>
					<div className="flex flex-wrap gap-x-2">
						<dt className="font-medium">Variables:</dt>
						<dd className="flex flex-wrap gap-1.5">
							{notification.variables.map((name) => (
								<span key={name} className="rounded bg-muted px-1.5 py-0.5 text-xs">
									<span className="font-mono">{`{{${name}}}`}</span>
									<span className="text-muted-foreground"> = {VARIABLE_EXAMPLES[name]}</span>
								</span>
							))}
						</dd>
					</div>
				</dl>
			</details>
		</article>
	);
}

export function NotificationsPlanPage() {
	const [selection, setSelection] = useState<Selection>(() => defaultSelection());
	const [loaded, setLoaded] = useState(false);
	const [view, setView] = useState<View>(() => defaultView());
	const [notes, setNotes] = useState<Notes>({});
	const [copied, setCopied] = useState<string | null>(null);
	const { audience, onlyIncluded, examples, open: openCards } = view;

	// Read what was saved after the page is on screen, so the server and browser render the same first.
	useEffect(() => {
		setSelection(normalizeSelection(readSaved(STORAGE_KEY)));
		setView(normalizeView(readSaved(VIEW_STORAGE_KEY)));
		setNotes(normalizeNotes(readSaved(NOTES_STORAGE_KEY)));
		setLoaded(true);
	}, []);

	useEffect(() => {
		if (loaded) writeSaved(STORAGE_KEY, selection);
	}, [loaded, selection]);

	useEffect(() => {
		if (loaded) writeSaved(VIEW_STORAGE_KEY, view);
	}, [loaded, view]);

	useEffect(() => {
		if (loaded) writeSaved(NOTES_STORAGE_KEY, notes);
	}, [loaded, notes]);

	useEffect(() => {
		if (!copied) return;
		const timeout = window.setTimeout(() => setCopied(null), 1500);
		return () => window.clearTimeout(timeout);
	}, [copied]);

	const counts = useMemo(() => countsFor(selection), [selection]);

	const visible = useMemo(
		() =>
			NOTIFICATIONS.filter((notification) => (audience === "all" || notification.audience === audience) && (!onlyIncluded || selection[notification.id]?.included)).sort(
				(a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier],
			),
		[audience, onlyIncluded, selection],
	);

	const audiencesShown = (["patient", "provider", "admin"] as const).filter((value) => visible.some((notification) => notification.audience === value));

	async function copy(key: string, text: string) {
		try {
			await navigator.clipboard.writeText(text);
			setCopied(key);
		} catch {
			setCopied(null);
			window.prompt("Copy this text:", text);
		}
	}

	function download() {
		const blob = new Blob([jsonExport(selection, notes)], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = "carepath-notifications.json";
		link.click();
		URL.revokeObjectURL(url);
	}

	function setChoice(id: string, patch: Partial<Choice>) {
		setSelection((previous) => ({ ...previous, [id]: { ...previous[id], ...patch } }));
	}

	return (
		<div className="min-h-svh bg-background text-foreground">
			<header className="border-b border-border">
				<div className="mx-auto max-w-5xl px-4 py-8">
					<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Planning</p>
					<h1 className="mt-1 text-2xl font-semibold sm:text-3xl">WhatsApp and email notifications</h1>
					<p className="mt-2 max-w-2xl text-sm text-muted-foreground">
						Every message Carepath should send, to patients, providers and the admin team. Choose what goes into the first release and
						which channels each message uses, read or copy the text, then export it for building and for WhatsApp template approval.
						Your choices are saved in this browser. Nothing here sends a message.
					</p>
					<details className="mt-4 max-w-2xl rounded-xl border border-border bg-card p-3 text-sm">
						<summary className="cursor-pointer font-medium">How this works when a person is in several Services</summary>
						<ul className="mt-2 list-disc space-y-1.5 pl-5 text-muted-foreground">
							<li>
								<strong className="text-foreground">One per Service:</strong> a message about one booking, application or event names the Service, for example
								"Dr. Rishi Raj Singh (Osteopathy)", so a person in two Services can tell which profile it is about.
							</li>
							<li>
								<strong className="text-foreground">One per person:</strong> the morning agenda, the weekly summary, the unanswered-requests nudge, the Inbox digest and login
								codes are sent once to the person and list all their Services. They are never sent once per profile.
							</li>
							<li>
								<strong className="text-foreground">Admins:</strong> "new application waiting" goes to the admins of the Service it is for. Feedback and delivery
								failures go to the platform owners.
							</li>
							<li>
								<strong className="text-foreground">Shared:</strong> WhatsApp templates and the sending number are shared by every Service, so Service-specific wording comes from
								variables such as the Service name, not from separate templates.
							</li>
							<li>
								<strong className="text-foreground">Open question:</strong> if a person's Services use different time zones, which zone does a one-per-person morning
								message use? Suggested: the zone of their first appointment that day.
							</li>
						</ul>
					</details>
				</div>
			</header>

			<div className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
				<div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3">
					<div className="flex flex-wrap items-center gap-2" role="group" aria-label="Show messages for">
						{AUDIENCES.map((item) => (
							<Button key={item.value} type="button" size="sm" variant={audience === item.value ? "default" : "outline"} onClick={() => setView((previous) => ({ ...previous, audience: item.value }))}>
								{item.label}
							</Button>
						))}
						<span className="mx-1 hidden h-5 w-px bg-border sm:block" />
						<ChannelToggle label="Only the first release" checked={onlyIncluded} onChange={(value) => setView((previous) => ({ ...previous, onlyIncluded: value }))} />
						<ChannelToggle label="Show example values" checked={examples} onChange={(value) => setView((previous) => ({ ...previous, examples: value }))} />
					</div>
					<div className="flex flex-wrap items-center justify-between gap-2 text-sm">
						<p aria-live="polite">
							<strong>{counts.included}</strong> in the first release · <strong>{counts.whatsapp}</strong> WhatsApp · <strong>{counts.email}</strong> email
						</p>
						<div className="flex flex-wrap gap-2">
							<Button type="button" size="sm" variant="outline" onClick={() => setView((previous) => ({ ...previous, open: Object.fromEntries(visible.map((n) => [n.id, true])) }))}>
								Expand all
							</Button>
							<Button type="button" size="sm" variant="outline" onClick={() => setView((previous) => ({ ...previous, open: {} }))}>
								Collapse all
							</Button>
							<Button type="button" size="sm" variant="outline" onClick={() => setSelection(defaultSelection())}>
								Reset choices
							</Button>
						</div>
					</div>
				</div>
			</div>

			<main className="mx-auto max-w-5xl space-y-10 px-4 py-8">
				{audiencesShown.length === 0 ? <p className="text-sm text-muted-foreground">Nothing matches these filters.</p> : null}
				{audiencesShown.map((value) => (
					<section key={value} aria-labelledby={`heading-${value}`}>
						<h2 id={`heading-${value}`} className="text-lg font-semibold">
							{AUDIENCE_HEADINGS[value]}
						</h2>
						<div className="mt-4 space-y-3">
							{visible
								.filter((notification) => notification.audience === value)
								.map((notification) => (
									<NotificationCard
										key={notification.id}
										notification={notification}
										choice={selection[notification.id]}
										examples={examples}
										open={Boolean(openCards[notification.id])}
										onOpenChange={(open) =>
											setView((previous) => {
												const next = { ...previous.open };
												if (open) next[notification.id] = true;
												else delete next[notification.id];
												return { ...previous, open: next };
											})
										}
										note={notes[notification.id] ?? ""}
										onNote={(text) => setNotes((previous) => withNote(previous, notification.id, text))}
										onChoice={(patch) => setChoice(notification.id, patch)}
										onCopy={copy}
										copied={copied}
									/>
								))}
						</div>
					</section>
				))}

				<section aria-labelledby="heading-export" className="rounded-2xl border border-border bg-card p-4 shadow-sm">
					<h2 id="heading-export" className="text-lg font-semibold">
						Export what you chose
					</h2>
					<p className="mt-1 text-sm text-muted-foreground">
						Only messages marked "In the first release", and only on the channels you left on.
					</p>
					<div className="mt-3 flex flex-wrap gap-2">
						<Button type="button" variant="outline" onClick={() => void copy("export:whatsapp", whatsappExport(selection))} disabled={counts.whatsapp === 0}>
							{copied === "export:whatsapp" ? "Copied" : `Copy ${counts.whatsapp} WhatsApp templates`}
						</Button>
						<Button type="button" variant="outline" onClick={() => void copy("export:email", emailExport(selection))} disabled={counts.email === 0}>
							{copied === "export:email" ? "Copied" : `Copy ${counts.email} emails`}
						</Button>
						<Button type="button" onClick={download} disabled={counts.included === 0}>
							Download JSON for building
						</Button>
					</div>
				</section>
			</main>
		</div>
	);
}
