import { useEffect, useMemo, useState } from "react"
import { Badge } from "#/components/ui/badge"
import { Button } from "#/components/ui/button"
import {
	FORM_ROWS,
	HIDDEN,
	NONE,
	QUICK,
	SETTINGS_ITEMS,
	SETTINGS_PRESETS,
	STEPS,
	TASKS,
	TODAY_FIELD_COUNT,
	type FormRow,
	type RowState,
	type SettingsItem,
	type SettingsPreset,
} from "./data"

// TEMP: a clickable decision board for the onboarding and settings change.
// Delete this folder, src/routes/decide.tsx, and the temp plugin in vite.config.ts
// once the decisions are made. See .plan/maps/provider-onboarding-settings-simplification/.

type BoardState = {
	presetId: string
	groups: string[]
	assign: Record<string, string>
	accordion: boolean
	hideUnfinished: boolean
	rowState: Record<string, RowState>
	checklist: Record<string, boolean>
	notes: string
}

const STORAGE_KEY = "decision-board:v1"
const OPTIONAL_LISTS = new Set(["services", "testimonials", "video", "social", "credCore", "credExtra"])

function stateFromPreset(preset: SettingsPreset): Pick<BoardState, "presetId" | "groups" | "assign" | "accordion" | "hideUnfinished"> {
	return {
		presetId: preset.id,
		groups: [...preset.groups],
		assign: { ...preset.assign },
		accordion: preset.accordion,
		hideUnfinished: preset.hideUnfinished,
	}
}

function initialState(): BoardState {
	const suggested = SETTINGS_PRESETS.find((preset) => preset.id === "simple") ?? SETTINGS_PRESETS[0]
	return {
		...stateFromPreset(suggested),
		rowState: Object.fromEntries(FORM_ROWS.map((row) => [row.id, row.defaultState])),
		checklist: {},
		notes: "",
	}
}

function placementOf(item: SettingsItem, state: BoardState) {
	if (item.unfinished && state.hideUnfinished) return HIDDEN
	return state.assign[item.id] ?? NONE
}

function tapsFor(placement: string, accordion: boolean) {
	if (placement === HIDDEN || placement === NONE) return null
	if (placement === QUICK) return 1
	return accordion ? 3 : 2
}

function readsNothing(row: FormRow) {
	return !row.reviewer && !row.publicProfile && !row.directory && !row.booking
}

function checklistIncluded(row: FormRow, state: BoardState) {
	return state.checklist[row.id] ?? !readsNothing(row)
}

function buildSummary(state: BoardState) {
	const lines: string[] = []
	const presetLabel = SETTINGS_PRESETS.find((preset) => preset.id === state.presetId)?.label ?? "Custom"

	lines.push("SETTINGS PANEL")
	lines.push(`Started from: ${presetLabel}. Groups collapsed: ${state.accordion ? "yes" : "no"}. Hide unfinished entries: ${state.hideUnfinished ? "yes" : "no"}.`)
	for (const group of state.groups) {
		const labels = SETTINGS_ITEMS.filter((item) => placementOf(item, state) === group).map((item) => item.label)
		if (labels.length) lines.push(`- ${group || "Untitled"}: ${labels.join(", ")}`)
	}
	const quick = SETTINGS_ITEMS.filter((item) => placementOf(item, state) === QUICK).map((item) => item.label)
	const hidden = SETTINGS_ITEMS.filter((item) => placementOf(item, state) === HIDDEN).map((item) => item.label)
	const unlinked = SETTINGS_ITEMS.filter((item) => placementOf(item, state) === NONE).map((item) => item.label)
	if (quick.length) lines.push(`- Quick access (tab bar or home): ${quick.join(", ")}`)
	if (hidden.length) lines.push(`- Hidden: ${hidden.join(", ")}`)
	if (unlinked.length) lines.push(`- Not linked anywhere: ${unlinked.join(", ")}`)
	lines.push(
		`Taps to reach: ${TASKS.map((task) => {
			const item = SETTINGS_ITEMS.find((entry) => entry.id === task.item)
			const taps = item ? tapsFor(placementOf(item, state), state.accordion) : null
			return `${task.label} = ${taps === null ? "can't reach" : taps}`
		}).join("; ")}`,
	)

	const asked = FORM_ROWS.filter((row) => state.rowState[row.id] === "ask")
	const later = FORM_ROWS.filter((row) => state.rowState[row.id] === "later")
	const dropped = FORM_ROWS.filter((row) => state.rowState[row.id] === "drop")
	const undecided = FORM_ROWS.filter((row) => state.rowState[row.id] === "undecided")
	const count = (rows: FormRow[]) => rows.reduce((sum, row) => sum + row.count, 0)

	lines.push("")
	lines.push(`APPLICATION FORM (today ${TODAY_FIELD_COUNT} fields)`)
	lines.push(`- Asked in the first run (${count(asked)}): ${asked.map((row) => row.label).join("; ") || "nothing"}`)
	lines.push(`- Moved to later, edited in settings (${count(later.filter((row) => row.editor))}): ${later.filter((row) => row.editor).map((row) => row.label).join("; ") || "nothing"}`)
	const needsEditor = later.filter((row) => !row.editor)
	if (needsEditor.length) lines.push(`- Moved to later but NO editor exists, one would have to be built: ${needsEditor.map((row) => row.label).join("; ")}`)
	if (dropped.length) lines.push(`- Dropped: ${dropped.map((row) => row.label).join("; ")}`)
	if (undecided.length) lines.push(`- Still undecided: ${undecided.map((row) => row.label).join("; ")}`)

	const checklist = later.filter((row) => row.editor && checklistIncluded(row, state))
	lines.push("")
	lines.push(`FINISH-YOUR-PROFILE CHECKLIST: ${checklist.map((row) => `${row.label} -> ${row.editor}`).join("; ") || "empty"}`)

	if (state.notes.trim()) {
		lines.push("")
		lines.push(`NOTES: ${state.notes.trim()}`)
	}
	return lines.join("\n")
}

function Tag({ children, tone = "muted" }: { children: React.ReactNode; tone?: "muted" | "good" | "warn" | "bad" }) {
	const tones = {
		muted: "bg-muted text-muted-foreground",
		good: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
		warn: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
		bad: "bg-red-500/15 text-red-700 dark:text-red-300",
	}
	return <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium ${tones[tone]}`}>{children}</span>
}

function Phone({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<div className="mx-auto w-full max-w-[19rem] rounded-[2rem] border-[6px] border-foreground/80 bg-background p-3 shadow-lg">
			<p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
			<div className="max-h-[34rem] overflow-y-auto rounded-xl border border-border bg-card p-3">{children}</div>
		</div>
	)
}

function Section({ id, title, lead, children }: { id: string; title: string; lead: string; children: React.ReactNode }) {
	return (
		<section id={id} className="scroll-mt-4 border-t border-border pt-8">
			<h2 className="text-xl font-semibold tracking-tight">{title}</h2>
			<p className="mt-1 max-w-2xl text-sm text-muted-foreground">{lead}</p>
			<div className="mt-6">{children}</div>
		</section>
	)
}

const selectClass = "h-9 w-full min-w-0 rounded-md border border-input bg-background px-2 text-sm"

export function DecisionBoardPage() {
	const [state, setState] = useState<BoardState>(initialState)
	const [loaded, setLoaded] = useState(false)
	const [save, setSave] = useState<{ kind: "idle" | "saving" | "saved" | "failed"; at?: string }>({ kind: "idle" })
	const [copied, setCopied] = useState(false)

	useEffect(() => {
		try {
			const raw = window.localStorage.getItem(STORAGE_KEY)
			if (raw) {
				const parsed = JSON.parse(raw) as Partial<BoardState>
				setState((current) => ({ ...current, ...parsed }))
			}
		} catch {
			// no saved state, or storage blocked: start from the suggested layout
		}
		setLoaded(true)
	}, [])

	useEffect(() => {
		if (!loaded) return
		try {
			window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
		} catch {
			// storage blocked: the board still works for this visit
		}
	}, [state, loaded])

	const summary = useMemo(() => buildSummary(state), [state])

	function applyPreset(preset: SettingsPreset) {
		setState((current) => ({ ...current, ...stateFromPreset(preset) }))
	}

	function assignItem(itemId: string, placement: string) {
		setState((current) => ({ ...current, presetId: "custom", assign: { ...current.assign, [itemId]: placement } }))
	}

	function renameGroup(index: number, name: string) {
		setState((current) => {
			const old = current.groups[index]
			const groups = current.groups.map((group, i) => (i === index ? name : group))
			const assign = Object.fromEntries(Object.entries(current.assign).map(([key, value]) => [key, value === old ? name : value]))
			return { ...current, presetId: "custom", groups, assign }
		})
	}

	function addGroup() {
		setState((current) => ({ ...current, presetId: "custom", groups: [...current.groups, `New group ${current.groups.length + 1}`] }))
	}

	function setRow(id: string, value: RowState) {
		setState((current) => ({ ...current, rowState: { ...current.rowState, [id]: value } }))
	}

	async function saveForClaude() {
		setSave({ kind: "saving" })
		try {
			const response = await fetch("/__decisions", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ savedAt: new Date().toISOString(), summary, state }),
			})
			if (!response.ok) throw new Error(String(response.status))
			setSave({ kind: "saved", at: new Date().toLocaleTimeString() })
		} catch {
			setSave({ kind: "failed" })
		}
	}

	async function copySummary() {
		try {
			await navigator.clipboard.writeText(summary)
			setCopied(true)
			window.setTimeout(() => setCopied(false), 2500)
		} catch {
			setCopied(false)
		}
	}

	const asked = FORM_ROWS.filter((row) => state.rowState[row.id] === "ask")
	const askedCount = asked.reduce((sum, row) => sum + row.count, 0)
	// Lists are optional to fill in: an applicant can add none.
	const optionalAsked = asked.filter((row) => OPTIONAL_LISTS.has(row.id)).reduce((sum, row) => sum + row.count, 0)
	const undecidedRows = FORM_ROWS.filter((row) => state.rowState[row.id] === "undecided")
	const laterRows = FORM_ROWS.filter((row) => state.rowState[row.id] === "later")
	const needsEditor = laterRows.filter((row) => !row.editor)
	const checklistRows = laterRows.filter((row) => row.editor)

	const bookingFloor = FORM_ROWS.filter((row) => ["street", "csc", "hours"].includes(row.id) && state.rowState[row.id] !== "ask")
	const warnings: Array<{ tone: "warn" | "bad"; text: string }> = []
	if (bookingFloor.length) {
		warnings.push({
			tone: "bad",
			text: `Profiles go live as soon as they are approved, so without ${bookingFloor.map((row) => row.label.toLowerCase()).join(" and ")} a provider is listed but no one can book them.`,
		})
	}
	if (state.rowState.credCore !== "ask") {
		warnings.push({ tone: "warn", text: "Without credentials in the first run, reviewers have no trust signal to judge." })
	}
	if (needsEditor.length) {
		warnings.push({
			tone: "warn",
			text: `${needsEditor.map((row) => row.label).join(", ")} would move to "later", but no settings page edits ${needsEditor.length > 1 ? "them" : "it"}. An editor would have to be built.`,
		})
	}
	if (undecidedRows.length) {
		warnings.push({ tone: "warn", text: `${undecidedRows.length} group${undecidedRows.length > 1 ? "s" : ""} still need your decision: ${undecidedRows.map((row) => row.label).join(", ")}.` })
	}

	const visibleGroups = state.groups.filter((group) => SETTINGS_ITEMS.some((item) => placementOf(item, state) === group))
	const quickItems = SETTINGS_ITEMS.filter((item) => placementOf(item, state) === QUICK)
	const entriesOnScreen = SETTINGS_ITEMS.filter((item) => state.groups.includes(placementOf(item, state))).length

	return (
		<main className="min-h-screen bg-background pb-32 text-foreground">
			<div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
				<header>
					<p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Temporary page</p>
					<h1 className="mt-2 text-3xl font-semibold tracking-tight">Onboarding and settings: decision board</h1>
					<p className="mt-2 max-w-2xl text-sm text-muted-foreground">
						Everything here is clickable. Change things until it feels right, then press <strong>Save for Claude</strong> at the bottom. Your choices persist in this browser, so you can leave and come back.
					</p>
					<nav className="mt-4 flex flex-wrap gap-2 text-sm">
						{[
							["#big-picture", "The big picture"],
							["#settings", "1 Settings panel"],
							["#form", "2 Application form"],
							["#checklist", "3 After approval"],
							["#summary", "4 Your decisions"],
						].map(([href, label]) => (
							<a key={href} href={href} className="rounded-full border border-border px-3 py-1 hover:bg-muted">
								{label}
							</a>
						))}
					</nav>
				</header>

				<div className="mt-10 space-y-12">
					<Section id="big-picture" title="The big picture" lead="Two screens change. Four things are already decided; two are waiting on you, and the boards below are how you decide them.">
						<div className="grid gap-4 md:grid-cols-3">
							<div className="rounded-xl border border-border p-4">
								<p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Today</p>
								<ul className="mt-2 space-y-1.5 text-sm">
									<li>Applying takes <strong>52 questions</strong>, most of which nothing shows.</li>
									<li>Settings is <strong>one long list of 16 links</strong> under 7 headings.</li>
									<li>The community chat group has <strong>no link</strong> anywhere.</li>
									<li>Unfinished entries look like working settings.</li>
								</ul>
							</div>
							<div className="rounded-xl border border-border p-4">
								<p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Already decided</p>
								<ul className="mt-2 space-y-1.5 text-sm">
									<li>First run is <strong>11 required questions</strong> plus optional credentials.</li>
									<li>Approval makes the profile <strong>public and bookable at once</strong>.</li>
									<li>Reviewers can <strong>open credential documents</strong>.</li>
									<li>Each Service sets its own <strong>default offering</strong>; unfinished settings are hidden.</li>
								</ul>
							</div>
							<div className="rounded-xl border border-border p-4">
								<p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Waiting on you</p>
								<ul className="mt-2 space-y-1.5 text-sm">
									<li><strong>How the settings list is organised</strong>, and where quick things like the community chat group live. Board 1.</li>
									<li><strong>Four things with nowhere to edit later</strong>: social links, testimonials, video testimonials, booking buffers. Board 2.</li>
								</ul>
							</div>
						</div>
					</Section>

					<Section id="settings" title="1  Settings panel" lead="Pick a layout, then move any entry between groups. The phone shows what a provider would see, and the tap counts show how far each common job is.">
						<div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
							<div className="min-w-0 space-y-5">
								<div className="grid gap-2 sm:grid-cols-3">
									{SETTINGS_PRESETS.map((preset) => (
										<button
											key={preset.id}
											type="button"
											onClick={() => applyPreset(preset)}
											aria-pressed={state.presetId === preset.id}
											className={`rounded-xl border p-3 text-left text-sm transition-colors ${state.presetId === preset.id ? "border-foreground bg-muted" : "border-border hover:bg-muted/60"}`}
										>
											<span className="font-semibold">{preset.label}</span>
											<span className="mt-1 block text-xs text-muted-foreground">{preset.note}</span>
										</button>
									))}
								</div>

								<div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
									<label className="flex items-center gap-2">
										<input id="toggle-hide" type="checkbox" checked={state.hideUnfinished} onChange={(event) => setState((current) => ({ ...current, hideUnfinished: event.target.checked }))} />
										Hide unfinished entries
									</label>
									<label className="flex items-center gap-2">
										<input id="toggle-accordion" type="checkbox" checked={state.accordion} onChange={(event) => setState((current) => ({ ...current, accordion: event.target.checked }))} />
										Groups start collapsed (one extra tap)
									</label>
								</div>

								<div>
									<p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Group names</p>
									<div className="mt-2 flex flex-wrap gap-2">
										{state.groups.map((group, index) => (
											<input
												key={index}
												id={`group-name-${index}`}
												value={group}
												onChange={(event) => renameGroup(index, event.target.value)}
												className="h-9 w-44 rounded-md border border-input bg-background px-2 text-sm"
												aria-label={`Group ${index + 1} name`}
											/>
										))}
										<Button type="button" variant="outline" onClick={addGroup}>
											Add a group
										</Button>
									</div>
								</div>

								<div className="overflow-x-auto rounded-xl border border-border">
									<table className="w-full text-sm">
										<thead className="bg-muted text-left text-xs uppercase tracking-wide text-muted-foreground">
											<tr>
												<th className="px-3 py-2 font-medium">Entry</th>
												<th className="px-3 py-2 font-medium">Goes in</th>
											</tr>
										</thead>
										<tbody>
											{SETTINGS_ITEMS.map((item) => {
												const placement = state.assign[item.id] ?? NONE
												return (
													<tr key={item.id} className="border-t border-border align-middle">
														<td className="px-3 py-2">
															<span className="font-medium">{item.label}</span>
															{item.unfinished ? <span className="ml-2"><Tag tone="warn">unfinished</Tag></span> : null}
															<span className="block text-xs text-muted-foreground">{item.blurb}</span>
														</td>
														<td className="w-56 px-3 py-2">
															<select id={`assign-${item.id}`} className={selectClass} value={placement} onChange={(event) => assignItem(item.id, event.target.value)} aria-label={`Where ${item.label} goes`}>
																{state.groups.map((group) => (
																	<option key={group} value={group}>{group || "Untitled"}</option>
																))}
																<option value={QUICK}>Quick access (tab bar or home)</option>
																<option value={HIDDEN}>Hidden</option>
																<option value={NONE}>Not linked anywhere</option>
															</select>
														</td>
													</tr>
												)
											})}
										</tbody>
									</table>
								</div>
							</div>

							<div className="space-y-4">
								<Phone title="Settings, as a provider sees it">
									{quickItems.length ? (
										<div className="mb-3 rounded-lg bg-muted p-2">
											<p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Quick access</p>
											<div className="mt-1 flex flex-wrap gap-1.5">
												{quickItems.map((item) => (
													<span key={item.id} className="rounded-full border border-border bg-background px-2 py-0.5 text-xs">{item.label}</span>
												))}
											</div>
										</div>
									) : null}
									<div className="space-y-3">
										{visibleGroups.map((group) => {
											const items = SETTINGS_ITEMS.filter((item) => placementOf(item, state) === group)
											return (
												<div key={group}>
													<p className="text-xs font-semibold">
														{group || "Untitled"} <span className="font-normal text-muted-foreground">{state.accordion ? `(${items.length}) ›` : ""}</span>
													</p>
													{state.accordion ? null : (
														<ul className="mt-1 space-y-1">
															{items.map((item) => (
																<li key={item.id} className="rounded-md border border-border px-2 py-1.5 text-xs font-medium">{item.label}</li>
															))}
														</ul>
													)}
												</div>
											)
										})}
									</div>
								</Phone>

								<div className="rounded-xl border border-border p-3">
									<p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Taps from the tab bar</p>
									<ul className="mt-2 space-y-1.5 text-sm">
										{TASKS.map((task) => {
											const item = SETTINGS_ITEMS.find((entry) => entry.id === task.item)
											const taps = item ? tapsFor(placementOf(item, state), state.accordion) : null
											return (
												<li key={task.id} className="flex items-center justify-between gap-3">
													<span>{task.label}</span>
													{taps === null ? <Tag tone="bad">can't reach</Tag> : <Tag tone={taps <= 2 ? "good" : "warn"}>{taps} {taps === 1 ? "tap" : "taps"}</Tag>}
												</li>
											)
										})}
									</ul>
									<p className="mt-3 text-xs text-muted-foreground">{visibleGroups.length} groups, {entriesOnScreen} entries to scan. Today: 7 groups, 18.</p>
								</div>
							</div>
						</div>
					</Section>

					<Section id="form" title="2  Application form" lead="Today a new provider answers 52 questions. For each group choose: ask it when they apply, move it to later, or drop it. The phone shows the first run. Details with a red tag cannot be edited after approval.">
						<div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
							<div className="min-w-0 space-y-6">
								{STEPS.map((step) => {
									const rows = FORM_ROWS.filter((row) => row.step === step)
									return (
										<div key={step}>
											<p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{step}</p>
											<ul className="mt-2 space-y-2">
												{rows.map((row) => {
													const value = state.rowState[row.id] ?? row.defaultState
													return (
														<li key={row.id} className={`rounded-xl border p-3 ${value === "undecided" ? "border-amber-500/60" : "border-border"}`}>
															<div className="flex flex-wrap items-start justify-between gap-3">
																<div className="min-w-0 flex-1">
																	<p className="text-sm font-medium">
																		{row.label} <span className="font-normal text-muted-foreground">({row.count})</span>
																	</p>
																	<div className="mt-1.5 flex flex-wrap gap-1">
																		{row.reviewer ? <Tag tone="good">reviewer sees</Tag> : null}
																		{row.publicProfile ? <Tag>public profile</Tag> : null}
																		{row.directory ? <Tag>directory</Tag> : null}
																		{row.booking ? <Tag>booking needs it</Tag> : null}
																		{!row.auto && readsNothing(row) ? <Tag tone="warn">nothing shows this</Tag> : null}
																		{row.auto ? null : row.editor ? <Tag>edit later: {row.editor}</Tag> : <Tag tone="bad">no editor later</Tag>}
																	</div>
																	{row.note ? <p className="mt-1.5 text-xs text-muted-foreground">{row.note}</p> : null}
																</div>
																{row.auto ? (
																	<Tag tone="good">{row.auto}</Tag>
																) : (
																	<div className="flex shrink-0 overflow-hidden rounded-md border border-border text-xs" role="group" aria-label={`What to do with ${row.label}`}>
																		{([
																			["ask", "Ask now"],
																			["later", "Later"],
																			["drop", "Drop"],
																		] as const).map(([option, label]) => (
																			<button
																				key={option}
																				type="button"
																				onClick={() => setRow(row.id, option)}
																				aria-pressed={value === option}
																				className={`px-3 py-1.5 ${value === option ? "bg-foreground text-background" : "bg-background hover:bg-muted"}`}
																			>
																				{label}
																			</button>
																		))}
																	</div>
																)}
															</div>
															{value === "undecided" ? <p className="mt-2 text-xs font-medium text-amber-700 dark:text-amber-300">Needs your decision.</p> : null}
														</li>
													)
												})}
											</ul>
										</div>
									)
								})}
							</div>

							<div className="space-y-4 lg:sticky lg:top-4 lg:self-start">
								<Phone title="First run: Apply as a provider">
									<p className="text-xs text-muted-foreground">
										<strong className="text-foreground">{askedCount} questions</strong>, down from {TODAY_FIELD_COUNT}
									</p>
									<div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
										<div className="h-full rounded-full bg-foreground" style={{ width: `${Math.min(100, Math.round((askedCount / TODAY_FIELD_COUNT) * 100))}%` }} />
									</div>
									<ul className="mt-3 space-y-1.5">
										{asked.length ? (
											asked.map((row) => (
												<li key={row.id} className="rounded-md border border-border px-2 py-1.5 text-xs">
													{row.label}
												</li>
											))
										) : (
											<li className="text-xs text-muted-foreground">Nothing asked yet.</li>
										)}
									</ul>
									<p className="mt-3 text-[11px] text-muted-foreground">Plus a verified phone number and, for a new account, a password.</p>
								</Phone>

								{warnings.length ? (
									<div className="space-y-2">
										{warnings.map((warning) => (
											<p key={warning.text} className={`rounded-lg border p-2.5 text-xs ${warning.tone === "bad" ? "border-red-500/50 bg-red-500/10" : "border-amber-500/50 bg-amber-500/10"}`}>
												{warning.text}
											</p>
										))}
									</div>
								) : (
									<p className="rounded-lg border border-emerald-500/50 bg-emerald-500/10 p-2.5 text-xs">No problems with these choices.</p>
								)}
							</div>
						</div>
					</Section>

					<Section id="checklist" title="3  After approval: Finish your profile" lead="Everything moved to later and still editable becomes a checklist item. Untick anything not worth showing. None of it blocks the profile, which is already live.">
						<div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
							<div className="min-w-0">
								{checklistRows.length ? (
									<ul className="space-y-2">
										{checklistRows.map((row) => (
											<li key={row.id} className="flex items-start gap-3 rounded-xl border border-border p-3">
												<input id={`check-${row.id}`} type="checkbox" className="mt-1" checked={checklistIncluded(row, state)} onChange={(event) => setState((current) => ({ ...current, checklist: { ...current.checklist, [row.id]: event.target.checked } }))} />
												<label htmlFor={`check-${row.id}`} className="min-w-0 flex-1 text-sm">
													<span className="font-medium">{row.label}</span>
													<span className="block text-xs text-muted-foreground">Opens {row.editor}{readsNothing(row) ? " · nothing shows this, so unticked by default" : ""}</span>
												</label>
											</li>
										))}
									</ul>
								) : (
									<p className="text-sm text-muted-foreground">Nothing moved to later yet.</p>
								)}
								{needsEditor.length ? (
									<div className="mt-4 rounded-xl border border-amber-500/60 p-3 text-sm">
										<p className="font-medium">These would need a new editor before they could be on the checklist</p>
										<p className="mt-1 text-xs text-muted-foreground">{needsEditor.map((row) => row.label).join(", ")}</p>
									</div>
								) : null}
							</div>
							<Phone title="Dashboard after approval">
								<p className="text-sm font-semibold">Finish your profile</p>
								<p className="text-xs text-muted-foreground">Your profile is live. These make it better.</p>
								<ul className="mt-3 space-y-1.5">
									{checklistRows.filter((row) => checklistIncluded(row, state)).map((row) => (
										<li key={row.id} className="flex items-center justify-between gap-2 rounded-md border border-border px-2 py-1.5 text-xs">
											<span>{row.label}</span>
											<span className="text-muted-foreground">›</span>
										</li>
									))}
								</ul>
							</Phone>
						</div>
					</Section>

					<Section id="summary" title="4  Your decisions" lead="This is exactly what Claude receives. Add anything the boards can't say.">
						<label htmlFor="notes" className="text-sm font-medium">Anything else?</label>
						<textarea id="notes" value={state.notes} onChange={(event) => setState((current) => ({ ...current, notes: event.target.value }))} rows={3} placeholder="For example: keep social links, I want to see the review screen first..." className="mt-1 w-full rounded-md border border-input bg-background p-2 text-sm" />
						<pre className="mt-4 max-h-96 overflow-auto whitespace-pre-wrap rounded-xl border border-border bg-muted p-4 text-xs leading-relaxed">{summary}</pre>
					</Section>
				</div>
			</div>

			<div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 backdrop-blur">
				<div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
					<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
						<Badge variant="outline">{askedCount} of {TODAY_FIELD_COUNT} questions{optionalAsked ? ` (${optionalAsked} optional)` : ""}</Badge>
						<Badge variant="outline">{visibleGroups.length} settings groups</Badge>
						{undecidedRows.length ? <Badge variant="destructive">{undecidedRows.length} undecided</Badge> : <Badge variant="secondary">all decided</Badge>}
					</div>
					<div className="flex flex-wrap items-center gap-2">
						{save.kind === "saved" ? <span className="text-xs text-emerald-700 dark:text-emerald-300">Saved at {save.at}. Tell Claude it's ready.</span> : null}
						{save.kind === "failed" ? <span className="max-w-xs text-xs text-red-700 dark:text-red-300">Couldn't save from here (this only works when running locally). Use Copy and paste it to Claude.</span> : null}
						<Button type="button" variant="outline" onClick={() => void copySummary()}>{copied ? "Copied" : "Copy summary"}</Button>
						<Button type="button" onClick={() => void saveForClaude()} disabled={save.kind === "saving"}>{save.kind === "saving" ? "Saving..." : "Save for Claude"}</Button>
					</div>
				</div>
			</div>
		</main>
	)
}
