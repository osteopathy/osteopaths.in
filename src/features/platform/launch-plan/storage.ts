import { isCalendarDate } from "#/features/osteopathy/calendar-date";
import { GOALS, MILESTONES, TASKS, type Category, type Owner } from "./data";
import { DEFAULT_OUTREACH, normalizeOutreach, type OutreachInputs } from "./math";

export const STORAGE_KEY = "carepath:launch-plan:v1";
export const MAX_NOTE_LENGTH = 2000;

export const TABS = ["overview", "preparation", "weeks", "milestones", "traffic", "providers", "social"] as const;
export type Tab = (typeof TABS)[number];

export type View = {
	tab: Tab;
	/** Hide tasks already ticked off. */
	onlyOpen: boolean;
	owner: Owner | "all";
	category: Category | "all";
	/** Weeks left open on the Weeks tab. */
	openWeeks: number[];
};

export type PlanState = {
	/** Task ids that are done. */
	done: Record<string, true>;
	/** Milestone criteria that are met, keyed "milestoneId:index". */
	met: Record<string, true>;
	notes: Record<string, string>;
	city: string;
	/** The day week 1 starts, as YYYY-MM-DD, or empty. */
	startDate: string;
	outreach: OutreachInputs;
	view: View;
};

export function defaultState(): PlanState {
	return {
		done: {},
		met: {},
		notes: {},
		city: GOALS.defaultCity,
		startDate: "",
		outreach: { ...DEFAULT_OUTREACH },
		view: { tab: "overview", onlyOpen: false, owner: "all", category: "all", openWeeks: [] },
	};
}

const TASK_IDS = new Set(TASKS.map((task) => task.id));
const CRITERIA_KEYS = new Set(MILESTONES.flatMap((milestone) => milestone.criteria.map((_, index) => `${milestone.id}:${index}`)));
const CATEGORIES = new Set<string>(["product", "trust", "ops", "analytics", "brand", "content", "providers", "social", "partnerships", "launch"]);

function onlyKnownTrue(raw: unknown, known: Set<string>): Record<string, true> {
	const result: Record<string, true> = {};
	if (!raw || typeof raw !== "object") return result;
	for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
		if (known.has(key) && value === true) result[key] = true;
	}
	return result;
}

/** Reads a saved plan, keeping what is valid and dropping the rest, so an old or damaged save never breaks the page. */
export function normalizeState(raw: unknown): PlanState {
	const state = defaultState();
	if (!raw || typeof raw !== "object") return state;
	const saved = raw as Record<string, unknown>;

	state.done = onlyKnownTrue(saved.done, TASK_IDS);
	state.met = onlyKnownTrue(saved.met, CRITERIA_KEYS);

	if (saved.notes && typeof saved.notes === "object") {
		for (const [id, value] of Object.entries(saved.notes as Record<string, unknown>)) {
			if (TASK_IDS.has(id) && typeof value === "string" && value.trim()) state.notes[id] = value.slice(0, MAX_NOTE_LENGTH);
		}
	}
	if (typeof saved.city === "string" && saved.city.trim()) state.city = saved.city.trim().slice(0, 60);
	if (typeof saved.startDate === "string" && (saved.startDate === "" || isCalendarDate(saved.startDate))) state.startDate = saved.startDate;
	state.outreach = normalizeOutreach(saved.outreach);

	if (saved.view && typeof saved.view === "object") {
		const view = saved.view as Record<string, unknown>;
		if (typeof view.tab === "string" && (TABS as readonly string[]).includes(view.tab)) state.view.tab = view.tab as Tab;
		if (typeof view.onlyOpen === "boolean") state.view.onlyOpen = view.onlyOpen;
		if (view.owner === "you" || view.owner === "helper" || view.owner === "all") state.view.owner = view.owner;
		if (typeof view.category === "string" && (view.category === "all" || CATEGORIES.has(view.category))) state.view.category = view.category as View["category"];
		if (Array.isArray(view.openWeeks)) {
			state.view.openWeeks = view.openWeeks.filter((week): week is number => Number.isInteger(week) && week >= 1 && week <= 15);
		}
	}
	return state;
}

export function withDone(state: PlanState, id: string, done: boolean): PlanState {
	const next = { ...state.done };
	if (done) next[id] = true;
	else delete next[id];
	return { ...state, done: next };
}

export function withMet(state: PlanState, key: string, met: boolean): PlanState {
	const next = { ...state.met };
	if (met) next[key] = true;
	else delete next[key];
	return { ...state, met: next };
}

export function withNote(state: PlanState, id: string, text: string): PlanState {
	const notes = { ...state.notes };
	if (text.trim()) notes[id] = text.slice(0, MAX_NOTE_LENGTH);
	else delete notes[id];
	return { ...state, notes };
}
