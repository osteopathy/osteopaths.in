import { useEffect, useMemo, useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { CHECKED_ON, DISCLAIMER, QUESTIONS, TOPIC_LABELS, TOP_BLOCKERS, type Confidence, type Question, type Risk, type Topic } from "./data";
import {
	MAX_NOTE_LENGTH,
	STATUS_LABELS,
	STORAGE_KEY,
	defaultState,
	lawyerBriefing,
	normalizeState,
	risksAsJson,
	risksAsText,
	statusCounts,
	statusOf,
	visibleQuestions,
	withNote,
	withStatus,
	type RisksState,
	type Status,
	type View,
} from "./storage";

const RISK_STYLE: Record<Risk, { label: string; className: string }> = {
	high: { label: "High risk", className: "bg-rose-500/15 text-rose-800 dark:text-rose-300" },
	medium: { label: "Medium risk", className: "bg-amber-500/15 text-amber-800 dark:text-amber-300" },
	low: { label: "Low risk", className: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300" },
};

const CONFIDENCE_LABEL: Record<Confidence, { label: string; hint: string }> = {
	established: { label: "Settled", hint: "Written in a law or regulation, or a fact about our own product." },
	reported: { label: "From reports", hint: "From news and law-firm summaries, not the official text. Have a lawyer confirm." },
	unclear: { label: "Unclear", hint: "Contested, changing, or different state by state. A lawyer has to decide." },
};

function readSaved(): unknown {
	try {
		return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
	} catch {
		return null;
	}
}

function writeSaved(state: RisksState) {
	try {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
	} catch {
		// storage can be blocked (private window); the page still works for this visit
	}
}

function QuestionCard({
	question,
	state,
	open,
	onOpenChange,
	onStatus,
	onNote,
	onCopy,
	copied,
}: {
	question: Question;
	state: RisksState;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onStatus: (status: Status) => void;
	onNote: (text: string) => void;
	onCopy: (key: string, text: string) => void;
	copied: string | null;
}) {
	const status = statusOf(state, question.id);
	const risk = RISK_STYLE[question.risk];
	const confidence = CONFIDENCE_LABEL[question.confidence];
	const note = state.notes[question.id] ?? "";
	return (
		<details
			id={`q-${question.id}`}
			className="rounded-2xl border border-border bg-card p-4 shadow-sm"
			open={open}
			onToggle={(event) => onOpenChange(event.currentTarget.open)}
		>
			<summary className="cursor-pointer">
				<span className="text-base font-semibold">{question.question}</span>
				<span className="mt-2 flex flex-wrap gap-1.5">
					<Badge variant="secondary" className={risk.className}>
						{risk.label}
					</Badge>
					<Badge variant="outline" title={confidence.hint}>
						{confidence.label}
					</Badge>
					<Badge variant={status === "done" ? "secondary" : "outline"}>{STATUS_LABELS[status]}</Badge>
					{note ? <Badge variant="secondary">Has notes</Badge> : null}
				</span>
			</summary>

			<div className="mt-4 space-y-4 text-sm">
				<section>
					<h4 className="font-semibold">The short answer</h4>
					<p className="mt-1 leading-relaxed">{question.answer}</p>
					<p className="mt-1 text-xs text-muted-foreground">{confidence.hint}</p>
				</section>

				<section>
					<h4 className="font-semibold">What could go wrong for the launch</h4>
					<p className="mt-1 leading-relaxed">{question.blocker}</p>
				</section>

				<section>
					<h4 className="font-semibold">What to do</h4>
					<ul className="mt-1 list-disc space-y-1 pl-5">
						{question.actions.map((action) => (
							<li key={action}>{action}</li>
						))}
					</ul>
				</section>

				{question.tellProvider ? (
					<section className="rounded-xl bg-muted p-3">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<h4 className="font-semibold">What to tell a provider</h4>
							<Button type="button" variant="outline" size="sm" onClick={() => onCopy(`tell:${question.id}`, question.tellProvider ?? "")}>
								{copied === `tell:${question.id}` ? "Copied" : "Copy"}
							</Button>
						</div>
						<p className="mt-1 leading-relaxed">{question.tellProvider}</p>
					</section>
				) : null}

				{question.lawyer ? (
					<section className="rounded-xl border border-border p-3">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<h4 className="font-semibold">Ask your lawyer</h4>
							<Button type="button" variant="outline" size="sm" onClick={() => onCopy(`lawyer:${question.id}`, question.lawyer ?? "")}>
								{copied === `lawyer:${question.id}` ? "Copied" : "Copy"}
							</Button>
						</div>
						<p className="mt-1 leading-relaxed">{question.lawyer}</p>
					</section>
				) : null}

				<section className="grid gap-3 sm:grid-cols-[12rem_1fr]">
					<label className="block">
						<span className="font-medium">Where this stands</span>
						<select
							className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-sm"
							aria-label={`Status of: ${question.question}`}
							value={status}
							onChange={(event) => onStatus(event.target.value as Status)}
						>
							{(Object.keys(STATUS_LABELS) as Status[]).map((value) => (
								<option key={value} value={value}>
									{STATUS_LABELS[value]}
								</option>
							))}
						</select>
					</label>
					<label className="block">
						<span className="font-medium">Your notes</span>
						<textarea
							className="mt-1 min-h-16 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
							placeholder="What the lawyer said, who you asked, what you decided. Saved in this browser."
							maxLength={MAX_NOTE_LENGTH}
							value={note}
							aria-label={`Notes on: ${question.question}`}
							onChange={(event) => onNote(event.target.value)}
						/>
					</label>
				</section>

				{question.sources.length ? (
					<section>
						<h4 className="font-semibold">Where this comes from</h4>
						<ul className="mt-1 space-y-1">
							{question.sources.map((source) => (
								<li key={source.url}>
									<a href={source.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
										{source.label}
									</a>
								</li>
							))}
						</ul>
					</section>
				) : (
					<p className="text-xs text-muted-foreground">No outside source is listed for this one. It is a fact about our own product, or a question for your lawyer.</p>
				)}
			</div>
		</details>
	);
}

export function LaunchRisksPage() {
	const [state, setState] = useState<RisksState>(() => defaultState());
	const [loaded, setLoaded] = useState(false);
	const [copied, setCopied] = useState<string | null>(null);

	// Read what was saved after the page is on screen, so the server and browser render the same first.
	useEffect(() => {
		setState(normalizeState(readSaved()));
		setLoaded(true);
	}, []);

	useEffect(() => {
		if (loaded) writeSaved(state);
	}, [loaded, state]);

	useEffect(() => {
		if (!copied) return;
		const timeout = window.setTimeout(() => setCopied(null), 1500);
		return () => window.clearTimeout(timeout);
	}, [copied]);

	const visible = useMemo(() => visibleQuestions(state), [state]);
	const counts = useMemo(() => statusCounts(state), [state]);
	const briefing = useMemo(() => lawyerBriefing(state), [state]);
	const topicsShown = (Object.keys(TOPIC_LABELS) as Topic[]).filter((topic) => visible.some((question) => question.topic === topic));
	const openIds = new Set(state.view.open);

	const setView = (patch: Partial<View>) => setState((previous) => ({ ...previous, view: { ...previous.view, ...patch } }));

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
		const blob = new Blob([risksAsJson(state)], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = "carepath-launch-risks.json";
		link.click();
		URL.revokeObjectURL(url);
	}

	function showAnswers(ids: string[]) {
		setState((previous) => ({
			...previous,
			view: { ...previous.view, topic: "all", risk: "all", search: "", hideSettled: false, open: [...new Set([...previous.view.open, ...ids])] },
		}));
		window.setTimeout(() => document.getElementById(`q-${ids[0]}`)?.scrollIntoView?.({ behavior: "smooth", block: "start" }), 50);
	}

	return (
		<div className="min-h-svh bg-background text-foreground">
			<header className="border-b border-border">
				<div className="mx-auto max-w-4xl px-4 py-8">
					<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Planning</p>
					<h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Launch risks: legal and practical blockers</h1>
					<p className="mt-2 max-w-2xl text-sm text-muted-foreground">
						What could stop or slow the launch, and what to do about it: providers whose employers may object, providers already on other platforms, who is allowed to
						practise, what you can and cannot say, and your own responsibilities as a platform. Written for India.
					</p>
					<div role="note" className="mt-4 max-w-2xl rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
						<p className="font-semibold">Read this first</p>
						<p className="mt-1">{DISCLAIMER}</p>
						<p className="mt-1 text-xs text-muted-foreground">Sources were read on {CHECKED_ON}. Every answer shows how sure it is, and links to where it comes from.</p>
					</div>
				</div>
			</header>

			<main className="mx-auto max-w-4xl space-y-8 px-4 py-8">
				<section aria-labelledby="top-blockers">
					<h2 id="top-blockers" className="text-lg font-semibold">
						The six things to deal with first
					</h2>
					<ul className="mt-3 grid gap-3 sm:grid-cols-2">
						{TOP_BLOCKERS.map((blocker) => (
							<li key={blocker.title} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
								<h3 className="text-base font-semibold">{blocker.title}</h3>
								<p className="mt-1 text-sm text-muted-foreground">{blocker.why}</p>
								<p className="mt-2 text-sm">
									<span className="font-medium">Do: </span>
									{blocker.do}
								</p>
								<Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => showAnswers(blocker.questionIds)}>
									Read the {blocker.questionIds.length === 1 ? "answer" : `${blocker.questionIds.length} answers`}
								</Button>
							</li>
						))}
					</ul>
				</section>

				<div className="sticky top-0 z-10 -mx-4 border-y border-border bg-background/95 px-4 py-3 backdrop-blur print:hidden">
					<div className="flex flex-wrap items-center gap-2">
						<input
							type="search"
							className="h-9 min-w-48 flex-1 rounded-lg border border-input bg-background px-3 text-sm"
							placeholder="Search the questions, for example osteopathy, consent, employer"
							aria-label="Search the questions"
							value={state.view.search}
							onChange={(event) => setView({ search: event.target.value })}
						/>
						<select
							className="h-9 rounded-lg border border-input bg-background px-2 text-sm"
							aria-label="Topic"
							value={state.view.topic}
							onChange={(event) => setView({ topic: event.target.value as View["topic"] })}
						>
							<option value="all">All topics</option>
							{(Object.keys(TOPIC_LABELS) as Topic[]).map((topic) => (
								<option key={topic} value={topic}>
									{TOPIC_LABELS[topic]}
								</option>
							))}
						</select>
						<select
							className="h-9 rounded-lg border border-input bg-background px-2 text-sm"
							aria-label="Risk"
							value={state.view.risk}
							onChange={(event) => setView({ risk: event.target.value as View["risk"] })}
						>
							<option value="all">Any risk</option>
							<option value="high">High risk</option>
							<option value="medium">Medium risk</option>
							<option value="low">Low risk</option>
						</select>
						<label className="flex items-center gap-2 text-sm">
							<input type="checkbox" className="size-4" checked={state.view.hideSettled} onChange={(event) => setView({ hideSettled: event.target.checked })} />
							Hide settled
						</label>
					</div>
					<p className="mt-2 text-sm" aria-live="polite">
						Showing {visible.length} of {QUESTIONS.length} · {counts.todo} to do · {counts.asked} asked the lawyer · {counts.done} settled
					</p>
				</div>

				{visible.length === 0 ? <p className="text-sm text-muted-foreground">Nothing matches these filters.</p> : null}

				{topicsShown.map((topic) => (
					<section key={topic} aria-labelledby={`topic-${topic}`}>
						<h2 id={`topic-${topic}`} className="text-lg font-semibold">
							{TOPIC_LABELS[topic]}
						</h2>
						<div className="mt-3 space-y-3">
							{visible
								.filter((question) => question.topic === topic)
								.map((question) => (
									<QuestionCard
										key={question.id}
										question={question}
										state={state}
										open={openIds.has(question.id)}
										onOpenChange={(open) =>
											setView({ open: open ? [...new Set([...state.view.open, question.id])] : state.view.open.filter((id) => id !== question.id) })
										}
										onStatus={(status) => setState((previous) => withStatus(previous, question.id, status))}
										onNote={(text) => setState((previous) => withNote(previous, question.id, text))}
										onCopy={copy}
										copied={copied}
									/>
								))}
						</div>
					</section>
				))}

				<section aria-labelledby="export" className="rounded-2xl border border-border bg-card p-4 shadow-sm print:hidden">
					<h2 id="export" className="text-lg font-semibold">
						Take it to your lawyer
					</h2>
					<p className="mt-1 text-sm text-muted-foreground">
						One click copies every question still open, highest risk first, with the background and your notes, ready to paste into an email.
					</p>
					<div className="mt-3 flex flex-wrap gap-2">
						<Button type="button" onClick={() => void copy("briefing", briefing)} disabled={!briefing}>
							{copied === "briefing" ? "Copied" : "Copy the questions for my lawyer"}
						</Button>
						<Button type="button" variant="outline" onClick={() => void copy("all", risksAsText(state))}>
							{copied === "all" ? "Copied" : "Copy everything as text"}
						</Button>
						<Button type="button" variant="outline" onClick={download}>
							Download JSON
						</Button>
						<Button type="button" variant="outline" onClick={() => window.print()}>
							Print
						</Button>
					</div>
					<p className="mt-3 text-xs text-muted-foreground">
						Related: the <a className="underline underline-offset-4" href="/launch-plan">15-week launch plan</a> and the{" "}
						<a className="underline underline-offset-4" href="/notifications-plan">notifications plan</a>.
					</p>
				</section>
			</main>
		</div>
	);
}
