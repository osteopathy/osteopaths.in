import { CHECKED_ON, DISCLAIMER, QUESTIONS, TOPIC_LABELS, lawyerQuestions, type Risk, type Topic } from "./data";

export const STORAGE_KEY = "carepath:launch-risks:v1";
export const MAX_NOTE_LENGTH = 2000;

/** Where a question stands: nothing done, put to the lawyer, or settled. */
export type Status = "todo" | "asked" | "done";
export const STATUS_LABELS: Record<Status, string> = { todo: "To do", asked: "Asked the lawyer", done: "Settled" };

export type View = {
	topic: Topic | "all";
	risk: Risk | "all";
	/** Hide questions already settled. */
	hideSettled: boolean;
	search: string;
	/** Questions left open. */
	open: string[];
};

export type RisksState = {
	/** Only questions that are not "todo" are kept. */
	status: Record<string, Status>;
	notes: Record<string, string>;
	view: View;
};

export function defaultState(): RisksState {
	return { status: {}, notes: {}, view: { topic: "all", risk: "all", hideSettled: false, search: "", open: [] } };
}

const IDS = new Set(QUESTIONS.map((question) => question.id));
const TOPICS = new Set<string>(Object.keys(TOPIC_LABELS));

/** Reads a saved state, keeping what is valid so an old or damaged save never breaks the page. */
export function normalizeState(raw: unknown): RisksState {
	const state = defaultState();
	if (!raw || typeof raw !== "object") return state;
	const saved = raw as Record<string, unknown>;

	if (saved.status && typeof saved.status === "object") {
		for (const [id, value] of Object.entries(saved.status as Record<string, unknown>)) {
			if (IDS.has(id) && (value === "asked" || value === "done")) state.status[id] = value;
		}
	}
	if (saved.notes && typeof saved.notes === "object") {
		for (const [id, value] of Object.entries(saved.notes as Record<string, unknown>)) {
			if (IDS.has(id) && typeof value === "string" && value.trim()) state.notes[id] = value.slice(0, MAX_NOTE_LENGTH);
		}
	}
	if (saved.view && typeof saved.view === "object") {
		const view = saved.view as Record<string, unknown>;
		if (view.topic === "all" || (typeof view.topic === "string" && TOPICS.has(view.topic))) state.view.topic = view.topic as View["topic"];
		if (view.risk === "all" || view.risk === "high" || view.risk === "medium" || view.risk === "low") state.view.risk = view.risk;
		if (typeof view.hideSettled === "boolean") state.view.hideSettled = view.hideSettled;
		if (typeof view.search === "string") state.view.search = view.search.slice(0, 100);
		if (Array.isArray(view.open)) state.view.open = view.open.filter((id): id is string => typeof id === "string" && IDS.has(id));
	}
	return state;
}

export function statusOf(state: RisksState, id: string): Status {
	return state.status[id] ?? "todo";
}

export function withStatus(state: RisksState, id: string, status: Status): RisksState {
	const next = { ...state.status };
	if (status === "todo") delete next[id];
	else next[id] = status;
	return { ...state, status: next };
}

export function withNote(state: RisksState, id: string, text: string): RisksState {
	const notes = { ...state.notes };
	if (text.trim()) notes[id] = text.slice(0, MAX_NOTE_LENGTH);
	else delete notes[id];
	return { ...state, notes };
}

/** Questions that pass the filters at the top of the page. */
export function visibleQuestions(state: RisksState) {
	const search = state.view.search.trim().toLowerCase();
	return QUESTIONS.filter((question) => {
		if (state.view.topic !== "all" && question.topic !== state.view.topic) return false;
		if (state.view.risk !== "all" && question.risk !== state.view.risk) return false;
		if (state.view.hideSettled && statusOf(state, question.id) === "done") return false;
		if (!search) return true;
		const haystack = [question.question, question.answer, question.blocker, ...question.actions, question.tellProvider ?? ""].join(" ").toLowerCase();
		return search.split(/\s+/).every((word) => haystack.includes(word));
	});
}

/** Counts for the summary line: how many questions are in each status. */
export function statusCounts(state: RisksState): Record<Status, number> {
	const counts: Record<Status, number> = { todo: 0, asked: 0, done: 0 };
	for (const question of QUESTIONS) counts[statusOf(state, question.id)] += 1;
	return counts;
}

const RISK_ORDER: Record<Risk, number> = { high: 0, medium: 1, low: 2 };

/** The questions for the lawyer that are not settled yet, highest risk first, as text to paste into an email. */
export function lawyerBriefing(state: RisksState): string {
	const open = lawyerQuestions()
		.filter((entry) => statusOf(state, entry.id) !== "done")
		.sort((a, b) => RISK_ORDER[a.risk] - RISK_ORDER[b.risk]);
	if (open.length === 0) return "";
	const lines = ["Questions for our lawyer before the launch", ""];
	open.forEach((entry, index) => {
		lines.push(`${index + 1}. [${entry.risk} risk, ${TOPIC_LABELS[entry.topic]}] ${entry.ask}`);
		lines.push(`   Background: ${entry.context}`);
		if (state.notes[entry.id]) lines.push(`   Our note: ${state.notes[entry.id].replace(/\n/g, " ")}`);
		lines.push("");
	});
	return lines.join("\n").trimEnd();
}

/** The whole FAQ as plain text, with each question's status and your notes, for a document or an email. */
export function risksAsText(state: RisksState): string {
	const lines = [`Launch risks: legal and practical blockers (sources read ${CHECKED_ON})`, DISCLAIMER, ""];
	for (const question of QUESTIONS) {
		lines.push(`${question.question}`);
		lines.push(`Risk: ${question.risk}. Confidence: ${question.confidence}. Status: ${STATUS_LABELS[statusOf(state, question.id)]}.`);
		lines.push(`Answer: ${question.answer}`);
		lines.push(`What could go wrong: ${question.blocker}`);
		lines.push("What to do:");
		for (const action of question.actions) lines.push(`  - ${action}`);
		if (question.tellProvider) lines.push(`What to tell a provider: ${question.tellProvider}`);
		if (question.lawyer) lines.push(`Ask the lawyer: ${question.lawyer}`);
		if (state.notes[question.id]) lines.push(`Our note: ${state.notes[question.id].replace(/\n/g, " ")}`);
		if (question.sources.length) lines.push(`Sources: ${question.sources.map((source) => source.url).join(" ")}`);
		lines.push("");
	}
	return lines.join("\n").trimEnd();
}

export function risksAsJson(state: RisksState): string {
	return JSON.stringify(
		{
			checkedOn: CHECKED_ON,
			disclaimer: DISCLAIMER,
			questions: QUESTIONS.map((question) => ({
				id: question.id,
				topic: TOPIC_LABELS[question.topic],
				question: question.question,
				risk: question.risk,
				confidence: question.confidence,
				status: statusOf(state, question.id),
				answer: question.answer,
				blocker: question.blocker,
				actions: question.actions,
				...(question.tellProvider ? { tellProvider: question.tellProvider } : {}),
				...(question.lawyer ? { askTheLawyer: question.lawyer } : {}),
				...(state.notes[question.id] ? { note: state.notes[question.id] } : {}),
				sources: question.sources,
			})),
		},
		null,
		2,
	);
}
