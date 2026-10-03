import { describe, expect, it } from "vitest";
import { CHECKED_ON, DISCLAIMER, QUESTIONS, TOPIC_LABELS, TOP_BLOCKERS, lawyerQuestions, questionById } from "./data";
import {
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
} from "./storage";

describe("the questions", () => {
	it("have unique ids and cover every topic", () => {
		expect(new Set(QUESTIONS.map((question) => question.id)).size).toBe(QUESTIONS.length);
		for (const topic of Object.keys(TOPIC_LABELS)) {
			expect(QUESTIONS.some((question) => question.topic === topic), topic).toBe(true);
		}
	});

	it("each say what could go wrong, what to do, and give a real answer", () => {
		for (const question of QUESTIONS) {
			expect(question.answer.length, question.id).toBeGreaterThan(80);
			expect(question.blocker.length, question.id).toBeGreaterThan(30);
			expect(question.actions.length, question.id).toBeGreaterThanOrEqual(2);
		}
	});

	it("link only to real web addresses, with no repeats inside one answer", () => {
		for (const question of QUESTIONS) {
			const urls = question.sources.map((source) => source.url);
			expect(new Set(urls).size, question.id).toBe(urls.length);
			for (const source of question.sources) {
				expect(source.label.length, question.id).toBeGreaterThan(5);
				expect(new URL(source.url).protocol, source.url).toBe("https:");
			}
		}
	});

	it("never claim something unsourced as reported or unclear without a question for a lawyer", () => {
		for (const question of QUESTIONS.filter((entry) => entry.sources.length === 0)) {
			expect(question.confidence === "established" || Boolean(question.lawyer), `${question.id} has no source and no lawyer question`).toBe(true);
		}
	});

	it("send every high-risk question to a lawyer, with at least three things to do", () => {
		for (const question of QUESTIONS.filter((entry) => entry.risk === "high")) {
			expect(question.lawyer, question.id).toBeTruthy();
			expect(question.actions.length, question.id).toBeGreaterThanOrEqual(3);
		}
	});

	it("give providers words to use for the questions they are likely to ask", () => {
		for (const id of ["employer-object", "other-listed", "doctors-listing", "osteopathy-status", "testimonials", "platform-liability"]) {
			expect(questionById(id)?.tellProvider, id).toBeTruthy();
		}
	});

	it("state the day the sources were read and that this is not legal advice", () => {
		expect(CHECKED_ON).toMatch(/^\d{4}-\d{2}-\d{2}$/);
		expect(DISCLAIMER).toMatch(/not legal advice/i);
	});

	it("keep the most important blockers pointing at questions that exist", () => {
		expect(TOP_BLOCKERS.length).toBeGreaterThanOrEqual(5);
		for (const blocker of TOP_BLOCKERS) {
			expect(blocker.questionIds.length, blocker.title).toBeGreaterThan(0);
			for (const id of blocker.questionIds) expect(questionById(id), `${blocker.title} -> ${id}`).toBeDefined();
		}
	});

	it("list the lawyer questions with their background", () => {
		const entries = lawyerQuestions();
		expect(entries.length).toBeGreaterThan(10);
		for (const entry of entries) {
			expect(entry.ask.endsWith("?") || entry.ask.endsWith("."), entry.id).toBe(true);
			expect(entry.context.length, entry.id).toBeGreaterThan(10);
		}
	});
});

describe("saved state", () => {
	it("starts with everything to do and nothing filtered", () => {
		const state = defaultState();
		expect(statusCounts(state)).toEqual({ todo: QUESTIONS.length, asked: 0, done: 0 });
		expect(visibleQuestions(state)).toHaveLength(QUESTIONS.length);
	});

	it("keeps valid saves and drops anything unknown or damaged", () => {
		const state = normalizeState({
			status: { "employer-object": "asked", "doctors-listing": "done", "gone-question": "done", "osteopathy-status": "maybe" },
			notes: { "employer-object": "Asked on Monday", "gone-question": "x", "claims": "   " },
			view: { topic: "data", risk: "high", hideSettled: true, search: "consent", open: ["claims", "gone-question", 5] },
		});
		expect(state.status).toEqual({ "employer-object": "asked", "doctors-listing": "done" });
		expect(state.notes).toEqual({ "employer-object": "Asked on Monday" });
		expect(state.view).toEqual({ topic: "data", risk: "high", hideSettled: true, search: "consent", open: ["claims"] });
	});

	it("falls back to the default for nothing, nonsense or a bad view", () => {
		expect(normalizeState(null)).toEqual(defaultState());
		expect(normalizeState("nonsense")).toEqual(defaultState());
		expect(normalizeState({ view: { topic: "nowhere", risk: "extreme", hideSettled: "yes" } })).toEqual(defaultState());
	});

	it("sets a status and clears it back to to-do, and sets and clears notes", () => {
		const base = defaultState();
		const asked = withStatus(base, "claims", "asked");
		expect(statusOf(asked, "claims")).toBe("asked");
		expect(statusOf(base, "claims")).toBe("todo");
		expect(withStatus(asked, "claims", "todo").status).toEqual({});
		const noted = withNote(base, "claims", "Send the posts on Friday");
		expect(noted.notes.claims).toBe("Send the posts on Friday");
		expect(withNote(noted, "claims", "  ").notes).toEqual({});
	});

	it("filters by topic, risk, settled and words", () => {
		const state = defaultState();
		const data = visibleQuestions({ ...state, view: { ...state.view, topic: "data" } });
		expect(data.length).toBeGreaterThan(0);
		expect(data.every((question) => question.topic === "data")).toBe(true);

		const high = visibleQuestions({ ...state, view: { ...state.view, risk: "high" } });
		expect(high.every((question) => question.risk === "high")).toBe(true);

		const settled = withStatus(state, "claims", "done");
		const hidden = visibleQuestions({ ...settled, view: { ...settled.view, hideSettled: true } });
		expect(hidden.some((question) => question.id === "claims")).toBe(false);

		const words = visibleQuestions({ ...state, view: { ...state.view, search: "osteopathy licensed" } });
		expect(words.map((question) => question.id)).toContain("osteopathy-status");
		expect(visibleQuestions({ ...state, view: { ...state.view, search: "zzzznotfound" } })).toEqual([]);
	});

	it("counts questions by status", () => {
		let state = defaultState();
		state = withStatus(state, "claims", "asked");
		state = withStatus(state, "testimonials", "done");
		expect(statusCounts(state)).toEqual({ todo: QUESTIONS.length - 2, asked: 1, done: 1 });
	});
});

describe("the lawyer briefing", () => {
	it("lists unsettled questions, highest risk first, with the background", () => {
		const text = lawyerBriefing(defaultState());
		expect(text.startsWith("Questions for our lawyer before the launch")).toBe(true);
		expect(text).toContain("1. [high risk");
		expect(text).toContain("Background:");
		const highAt = text.indexOf("[high risk");
		const lowAt = text.indexOf("[low risk");
		const mediumAt = text.indexOf("[medium risk");
		expect(highAt).toBeLessThan(mediumAt);
		expect(mediumAt).toBeLessThan(lowAt);
	});

	it("leaves out settled questions and includes your notes", () => {
		let state = withStatus(defaultState(), "osteopathy-status", "done");
		state = withNote(state, "claims", "Ten posts ready on Friday");
		const text = lawyerBriefing(state);
		expect(text).not.toContain("What may we say about an osteopath");
		expect(text).toContain("Our note: Ten posts ready on Friday");
	});

	it("is empty when every lawyer question is settled", () => {
		let state = defaultState();
		for (const entry of lawyerQuestions()) state = withStatus(state, entry.id, "done");
		expect(lawyerBriefing(state)).toBe("");
	});
});

describe("exports", () => {
	it("exports every question as text with the disclaimer, statuses, notes and sources", () => {
		let state = withStatus(defaultState(), "claims", "asked");
		state = withNote(state, "claims", "Send posts Friday");
		const text = risksAsText(state);
		expect(text).toContain("not legal advice");
		expect(text).toContain("Status: Asked the lawyer.");
		expect(text).toContain("Our note: Send posts Friday");
		expect(text).toContain("https://");
		for (const question of QUESTIONS) expect(text).toContain(question.question);
	});

	it("exports JSON with every question, its status and its sources", () => {
		const state = withStatus(defaultState(), "claims", "done");
		const parsed = JSON.parse(risksAsJson(state)) as { questions: Array<{ id: string; status: string; sources: unknown[] }>; checkedOn: string };
		expect(parsed.questions).toHaveLength(QUESTIONS.length);
		expect(parsed.questions.find((entry) => entry.id === "claims")?.status).toBe("done");
		expect(parsed.questions.find((entry) => entry.id === "employer-object")?.status).toBe("todo");
		expect(parsed.checkedOn).toBe(CHECKED_ON);
	});
});
