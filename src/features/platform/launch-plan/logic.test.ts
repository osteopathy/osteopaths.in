import { describe, expect, it } from "vitest";
import {
	GOALS,
	MILESTONES,
	PHASES,
	TARGETS,
	TASKS,
	TRAFFIC_SOURCES,
	expectedBookings,
	monthlyVisitors,
	phaseOf,
	targetsForWeek,
} from "./data";
import { planAsJson, planAsText, progressOf } from "./export";
import { DEFAULT_OUTREACH, currentWeek, normalizeOutreach, outreachMath, weekRangeLabel, weekStart } from "./math";
import { CONTENT_PILLARS, POSTING_RHYTHM, WEEKLY_THEMES } from "./playbooks";
import { defaultState, normalizeState, withDone, withMet, withNote } from "./storage";

describe("the plan's numbers", () => {
	it("covers weeks 1 to 15 once each, and only ever goes up", () => {
		expect(TARGETS.map((target) => target.week)).toEqual(Array.from({ length: 15 }, (_, index) => index + 1));
		for (const key of ["providersReady", "weeklyVisitors", "weeklyBookings", "followers", "waitlist"] as const) {
			for (let index = 1; index < TARGETS.length; index += 1) {
				expect(TARGETS[index][key], `${key} in week ${index + 1}`).toBeGreaterThanOrEqual(TARGETS[index - 1][key]);
			}
		}
	});

	it("ends on the targets the user chose", () => {
		expect(targetsForWeek(15).providersReady).toBe(GOALS.providers);
		expect(monthlyVisitors(15)).toBe(GOALS.monthlyVisitors);
		expect(targetsForWeek(3).providersReady).toBe(24);
	});

	it("splits the traffic sources and the content pillars into 100 percent", () => {
		expect(TRAFFIC_SOURCES.reduce((sum, source) => sum + source.share, 0)).toBe(100);
		expect(CONTENT_PILLARS.reduce((sum, pillar) => sum + pillar.share, 0)).toBe(100);
	});

	it("keeps the milestones consistent with the targets", () => {
		const text = (id: string) => MILESTONES.find((milestone) => milestone.id === id)!.criteria.join(" | ");
		expect(text("m2-buzz")).toContain(`${targetsForWeek(6).providersReady} providers`);
		expect(text("m2-buzz")).toContain(`${targetsForWeek(6).waitlist} people on the waitlist`);
		expect(text("m3-soft")).toContain(`${targetsForWeek(9).providersReady} providers`);
		expect(text("m3-soft")).toContain(`${targetsForWeek(9).weeklyBookings} bookings`);
		expect(text("m5-scale")).toContain(`${targetsForWeek(12).providersReady} providers`);
		expect(text("m5-scale")).toContain(`${targetsForWeek(12).weeklyVisitors.toLocaleString("en-US")} visitors`);
		expect(text("m5-scale")).toContain(`${targetsForWeek(12).weeklyBookings} bookings`);
		expect(text("m6-prove")).toContain("100 providers");
		expect(text("m6-prove")).toContain(`${targetsForWeek(15).weeklyBookings} bookings`);
	});

	it("keeps the visitor funnel in line with the booking targets, within 15 percent", () => {
		for (const target of TARGETS.filter((entry) => entry.week >= 9)) {
			const expected = expectedBookings(target.weeklyVisitors);
			expect(Math.abs(expected - target.weeklyBookings) / target.weeklyBookings, `week ${target.week}`).toBeLessThan(0.15);
		}
	});

	it("has one gate, before the public launch", () => {
		const gates = MILESTONES.filter((milestone) => milestone.gate);
		expect(gates).toHaveLength(1);
		expect(gates[0].week).toBeLessThan(10);
	});
});

describe("the tasks", () => {
	it("have unique ids and a real week", () => {
		expect(new Set(TASKS.map((task) => task.id)).size).toBe(TASKS.length);
		for (const task of TASKS) {
			expect(task.week, task.id).toBeGreaterThanOrEqual(1);
			expect(task.week, task.id).toBeLessThanOrEqual(15);
			expect(task.title.length, task.id).toBeGreaterThan(8);
			expect(task.detail.length, task.id).toBeGreaterThan(8);
		}
	});

	it("keep every week doable by one person: at least 3 and at most 10 tasks", () => {
		for (let week = 1; week <= 15; week += 1) {
			const count = TASKS.filter((task) => task.week === week).length;
			expect(count, `week ${week}`).toBeGreaterThanOrEqual(3);
			expect(count, `week ${week}`).toBeLessThanOrEqual(10);
		}
	});

	it("keep the clean-launch preparation in the first three weeks", () => {
		const prep = TASKS.filter((task) => task.prep);
		expect(prep.length).toBeGreaterThan(15);
		for (const task of prep) expect(task.week, task.id).toBeLessThanOrEqual(3);
	});

	it("have a review task in every milestone week", () => {
		for (const milestone of MILESTONES) {
			const reviews = TASKS.filter((task) => task.week === milestone.week && /review/i.test(task.title));
			expect(reviews.length, milestone.id).toBeGreaterThan(0);
		}
	});

	it("put the phases end to end across the 15 weeks", () => {
		expect(PHASES[0].weeks[0]).toBe(1);
		expect(PHASES[PHASES.length - 1].weeks[1]).toBe(15);
		for (let index = 1; index < PHASES.length; index += 1) expect(PHASES[index].weeks[0]).toBe(PHASES[index - 1].weeks[1] + 1);
		expect(phaseOf(7).id).toBe("soft");
		expect(phaseOf(15).id).toBe("grow");
	});

	it("have a social theme for each week and a posting rhythm for every phase", () => {
		expect(WEEKLY_THEMES.map((theme) => theme.week)).toEqual(Array.from({ length: 15 }, (_, index) => index + 1));
		expect(POSTING_RHYTHM).toHaveLength(PHASES.length);
	});
});

describe("provider outreach math", () => {
	it("works out about 36 new contacts a week to reach 100 providers from 24 in 12 weeks", () => {
		const result = outreachMath(DEFAULT_OUTREACH);
		expect(result.newProviders).toBe(76);
		expect(result.fromReferrals + result.fromOutreach).toBe(76);
		expect(result.contactsPerWeek).toBeGreaterThanOrEqual(34);
		expect(result.contactsPerWeek).toBeLessThanOrEqual(38);
		expect(result.demosPerWeek).toBeGreaterThan(2);
		expect(result.wentLivePerWeek).toBeGreaterThan(3);
	});

	it("needs fewer contacts when more providers arrive by introduction", () => {
		const cold = outreachMath({ ...DEFAULT_OUTREACH, referralShare: 0 });
		const warm = outreachMath({ ...DEFAULT_OUTREACH, referralShare: 0.6 });
		expect(warm.contactsPerWeek).toBeLessThan(cold.contactsPerWeek);
	});

	it("needs more contacts when conversion is worse, and never divides by zero", () => {
		const base = outreachMath(DEFAULT_OUTREACH);
		const worse = outreachMath({ ...DEFAULT_OUTREACH, contactToReply: 0.1 });
		expect(worse.contactsPerWeek).toBeGreaterThan(base.contactsPerWeek);
		const zero = outreachMath({ ...DEFAULT_OUTREACH, contactToReply: 0 });
		expect(Number.isFinite(zero.contactsPerWeek)).toBe(true);
	});

	it("needs nothing when the target is already met", () => {
		expect(outreachMath({ ...DEFAULT_OUTREACH, target: 20, existing: 24 }).contactsPerWeek).toBe(0);
	});

	it("keeps typed numbers in range and ignores nonsense", () => {
		const result = normalizeOutreach({ target: -5, existing: 99999, outreachWeeks: 0, referralShare: 5, contactToReply: "lots", replyToDemo: NaN });
		expect(result.target).toBe(1);
		expect(result.existing).toBe(5000);
		expect(result.outreachWeeks).toBe(1);
		expect(result.referralShare).toBe(0.95);
		expect(result.contactToReply).toBe(DEFAULT_OUTREACH.contactToReply);
		expect(result.replyToDemo).toBe(DEFAULT_OUTREACH.replyToDemo);
		expect(normalizeOutreach(null)).toEqual(DEFAULT_OUTREACH);
	});
});

describe("week dates", () => {
	it("counts seven days a week from the chosen start", () => {
		expect(weekStart("2026-10-12", 1)).toBe("2026-10-12");
		expect(weekStart("2026-10-12", 2)).toBe("2026-10-19");
		expect(weekStart("2026-10-12", 15)).toBe("2027-01-18");
		expect(weekRangeLabel("2026-10-12", 1)).toMatch(/12 Oct.*18 Oct/);
	});

	it("finds which week a day is in, and none before, after or without a start", () => {
		expect(currentWeek("2026-10-12", "2026-10-12")).toBe(1);
		expect(currentWeek("2026-10-12", "2026-10-18")).toBe(1);
		expect(currentWeek("2026-10-12", "2026-10-19")).toBe(2);
		expect(currentWeek("2026-10-12", "2027-01-24")).toBe(15);
		expect(currentWeek("2026-10-12", "2027-01-25")).toBeNull();
		expect(currentWeek("2026-10-12", "2026-10-11")).toBeNull();
		expect(currentWeek("", "2026-10-12")).toBeNull();
	});

	it("shows no dates until a real start day is chosen", () => {
		expect(weekStart("", 3)).toBeNull();
		expect(weekRangeLabel("not a date", 3)).toBeNull();
	});
});

describe("saved state", () => {
	it("starts empty, in the chosen city, on the overview", () => {
		const state = defaultState();
		expect(state.city).toBe("Bengaluru");
		expect(state.view.tab).toBe("overview");
		expect(progressOf(state).done).toBe(0);
	});

	it("keeps valid saves and drops anything unknown or damaged", () => {
		const first = TASKS[0].id;
		const state = normalizeState({
			done: { [first]: true, "gone-task": true, [TASKS[1].id]: "yes" },
			met: { "m1-clean:0": true, "m1-clean:99": true },
			notes: { [first]: "Call Monday", "gone-task": "x", [TASKS[2].id]: "   " },
			city: "  Cuttack  ",
			startDate: "2026-10-12",
			view: { tab: "traffic", onlyOpen: true, owner: "helper", category: "providers", openWeeks: [1, 99, "x", 4] },
		});
		expect(state.done).toEqual({ [first]: true });
		expect(state.met).toEqual({ "m1-clean:0": true });
		expect(state.notes).toEqual({ [first]: "Call Monday" });
		expect(state.city).toBe("Cuttack");
		expect(state.startDate).toBe("2026-10-12");
		expect(state.view).toEqual({ tab: "traffic", onlyOpen: true, owner: "helper", category: "providers", openWeeks: [1, 4] });
	});

	it("falls back to the default for nothing, nonsense or a bad date", () => {
		expect(normalizeState(null)).toEqual(defaultState());
		expect(normalizeState("nonsense")).toEqual(defaultState());
		expect(normalizeState({ startDate: "tomorrow", view: { tab: "nowhere", owner: "everyone" } })).toEqual(defaultState());
	});

	it("ticks, unticks, notes and clears notes without changing the original", () => {
		const base = defaultState();
		const ticked = withDone(base, TASKS[0].id, true);
		expect(ticked.done).toEqual({ [TASKS[0].id]: true });
		expect(base.done).toEqual({});
		expect(withDone(ticked, TASKS[0].id, false).done).toEqual({});
		expect(withMet(base, "m1-clean:0", true).met).toEqual({ "m1-clean:0": true });
		const noted = withNote(base, TASKS[0].id, "Ask the photographer");
		expect(noted.notes[TASKS[0].id]).toBe("Ask the photographer");
		expect(withNote(noted, TASKS[0].id, "  ").notes).toEqual({});
	});
});

describe("progress and exports", () => {
	it("counts everything and the must-haves", () => {
		let state = defaultState();
		const must = TASKS.filter((task) => task.priority === "must");
		state = withDone(state, must[0].id, true);
		const progress = progressOf(state);
		expect(progress.total).toBe(TASKS.length);
		expect(progress.done).toBe(1);
		expect(progress.mustDone).toBe(1);
		expect(progress.mustTotal).toBe(must.length);
	});

	it("exports week by week with ticks, notes, dates and targets", () => {
		let state = { ...defaultState(), startDate: "2026-10-12" };
		state = withDone(state, TASKS[0].id, true);
		state = withNote(state, TASKS[0].id, "Done with the owner");
		const text = planAsText(state);
		expect(text).toContain("Launch plan for Bengaluru: 15 weeks");
		expect(text).toContain("WEEK 1 (");
		expect(text).toContain(`[x] ${TASKS[0].title}`);
		expect(text).toContain("Note: Done with the owner");
		expect(text).toContain("WEEK 15");
		expect(text).toContain("100 providers ready");
	});

	it("exports JSON with every task, its status and the milestones", () => {
		const state = withMet(withDone(defaultState(), TASKS[0].id, true), "m1-clean:0", true);
		const parsed = JSON.parse(planAsJson(state)) as {
			tasks: Array<{ id: string; done: boolean }>;
			milestones: Array<{ id: string; criteria: Array<{ met: boolean }> }>;
			targets: unknown[];
		};
		expect(parsed.tasks).toHaveLength(TASKS.length);
		expect(parsed.tasks[0].done).toBe(true);
		expect(parsed.tasks[1].done).toBe(false);
		expect(parsed.milestones[0].criteria[0].met).toBe(true);
		expect(parsed.targets).toHaveLength(15);
	});
});
