import { useEffect, useState } from "react";
import { Button } from "#/components/ui/button";
import { CATEGORY_LABELS, type Category } from "./data";
import { planAsJson, planAsText, progressOf } from "./export";
import { Card, ProgressBar, type PlanContext } from "./parts";
import { STORAGE_KEY, TABS, defaultState, normalizeState, type PlanState, type Tab } from "./storage";
import { ProvidersTab, SocialTab, TrafficTab } from "./tabs-growth";
import { MilestonesTab, OverviewTab, PreparationTab, WeeksTab } from "./tabs-plan";

const TAB_LABELS: Record<Tab, string> = {
	overview: "Overview",
	preparation: "Preparation",
	weeks: "Weeks",
	milestones: "Milestones",
	traffic: "Traffic",
	providers: "Providers",
	social: "Social media",
};

/** The tabs that list tasks, so the filters apply to them. */
const FILTERED_TABS: Tab[] = ["overview", "preparation", "weeks"];

function readSaved(): unknown {
	try {
		return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
	} catch {
		return null;
	}
}

function writeSaved(state: PlanState) {
	try {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
	} catch {
		// storage can be blocked (private window); the page still works for this visit
	}
}

export function LaunchPlanPage() {
	const [state, setState] = useState<PlanState>(() => defaultState());
	const [loaded, setLoaded] = useState(false);
	const [copied, setCopied] = useState<string | null>(null);
	const [confirmReset, setConfirmReset] = useState(false);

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
		const blob = new Blob([planAsJson(state)], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = "carepath-launch-plan.json";
		link.click();
		URL.revokeObjectURL(url);
	}

	const ctx: PlanContext = { state, update: (change) => setState(change), copy, copied };
	const setView = (patch: Partial<PlanState["view"]>) => setState((previous) => ({ ...previous, view: { ...previous.view, ...patch } }));
	const { tab } = state.view;
	const overall = progressOf(state);

	return (
		<div className="min-h-svh bg-background text-foreground">
			<header className="border-b border-border">
				<div className="mx-auto max-w-5xl px-4 py-8">
					<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Planning</p>
					<h1 className="mt-1 text-2xl font-semibold sm:text-3xl">15-week launch plan</h1>
					<p className="mt-2 max-w-2xl text-sm text-muted-foreground">
						A clean launch for one city, with organic social media, 100 providers ready to take bookings and 5,000 visitors a month by week 15. Written for one person,
						with the tasks that can be handed off marked. Tick things off and add notes as you go. Everything is saved in this browser.
					</p>
					<div className="mt-4 grid max-w-xl gap-3 sm:grid-cols-2">
						<label className="block text-sm">
							<span className="font-medium">Launch city</span>
							<input
								className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
								value={state.city}
								maxLength={60}
								onChange={(event) => setState((previous) => ({ ...previous, city: event.target.value }))}
							/>
						</label>
						<label className="block text-sm">
							<span className="font-medium">Week 1 starts on</span>
							<input
								type="date"
								className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
								value={state.startDate}
								onChange={(event) => setState((previous) => ({ ...previous, startDate: event.target.value }))}
							/>
						</label>
					</div>
				</div>
			</header>

			<div className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur print:hidden">
				<div className="mx-auto max-w-5xl space-y-2 px-4 py-3">
					<div className="flex flex-wrap gap-2" role="tablist" aria-label="Sections">
						{TABS.map((name) => (
							<Button key={name} type="button" role="tab" aria-selected={tab === name} size="sm" variant={tab === name ? "default" : "outline"} onClick={() => setView({ tab: name })}>
								{TAB_LABELS[name]}
							</Button>
						))}
					</div>
					<div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
						<span aria-live="polite">
							<strong>{overall.done}</strong> of {overall.total} tasks done
						</span>
						{FILTERED_TABS.includes(tab) ? (
							<>
								<label className="flex items-center gap-2">
									<input type="checkbox" className="size-4" checked={state.view.onlyOpen} onChange={(event) => setView({ onlyOpen: event.target.checked })} />
									Hide done
								</label>
								<label className="flex items-center gap-2">
									<span className="text-muted-foreground">Show</span>
									<select
										className="h-8 rounded-lg border border-input bg-background px-2 text-sm"
										aria-label="Owner"
										value={state.view.owner}
										onChange={(event) => setView({ owner: event.target.value as PlanState["view"]["owner"] })}
									>
										<option value="all">All tasks</option>
										<option value="you">Only mine</option>
										<option value="helper">Can hand off</option>
									</select>
								</label>
								<label className="flex items-center gap-2">
									<select
										className="h-8 rounded-lg border border-input bg-background px-2 text-sm"
										aria-label="Kind of work"
										value={state.view.category}
										onChange={(event) => setView({ category: event.target.value as Category | "all" })}
									>
										<option value="all">All kinds of work</option>
										{(Object.keys(CATEGORY_LABELS) as Category[]).map((category) => (
											<option key={category} value={category}>
												{CATEGORY_LABELS[category]}
											</option>
										))}
									</select>
								</label>
							</>
						) : null}
					</div>
				</div>
			</div>

			<main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
				{tab === "overview" ? <OverviewTab ctx={ctx} goTo={(next) => setView({ tab: next })} /> : null}
				{tab === "preparation" ? <PreparationTab ctx={ctx} /> : null}
				{tab === "weeks" ? <WeeksTab ctx={ctx} /> : null}
				{tab === "milestones" ? <MilestonesTab ctx={ctx} /> : null}
				{tab === "traffic" ? <TrafficTab ctx={ctx} /> : null}
				{tab === "providers" ? <ProvidersTab ctx={ctx} /> : null}
				{tab === "social" ? <SocialTab ctx={ctx} /> : null}

				<div className="print:hidden">
					<Card title="Take it with you" hint="Copy the whole plan as text for a document or chat, download it for building, or print it.">
						<ProgressBar done={overall.mustDone} total={overall.mustTotal} label="Must-have tasks done" />
						<div className="mt-3 flex flex-wrap gap-2">
							<Button type="button" variant="outline" onClick={() => void copy("export:text", planAsText(state))}>
								{copied === "export:text" ? "Copied" : "Copy plan as text"}
							</Button>
							<Button type="button" variant="outline" onClick={download}>
								Download JSON
							</Button>
							<Button type="button" variant="outline" onClick={() => window.print()}>
								Print
							</Button>
							<Button
								type="button"
								variant={confirmReset ? "destructive" : "ghost"}
								onClick={() => {
									if (!confirmReset) {
										setConfirmReset(true);
										return;
									}
									setState(defaultState());
									setConfirmReset(false);
								}}
								onBlur={() => setConfirmReset(false)}
							>
								{confirmReset ? "Click again to erase all progress and notes" : "Reset everything"}
							</Button>
						</div>
					</Card>
				</div>
			</main>
		</div>
	);
}
