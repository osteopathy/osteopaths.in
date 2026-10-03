import { CATEGORY_LABELS, MILESTONES, TARGETS, TASKS, phaseOf, type Task } from "./data";
import { weekRangeLabel } from "./math";
import type { PlanState } from "./storage";

export type Progress = { done: number; total: number; mustDone: number; mustTotal: number };

/** How much of a set of tasks is done. */
export function progressOf(state: PlanState, tasks: Task[] = TASKS): Progress {
	const must = tasks.filter((task) => task.priority === "must");
	return {
		done: tasks.filter((task) => state.done[task.id]).length,
		total: tasks.length,
		mustDone: must.filter((task) => state.done[task.id]).length,
		mustTotal: must.length,
	};
}

/** The plan as plain text, week by week, with ticks and notes. Easy to paste into a document or a chat. */
export function planAsText(state: PlanState): string {
	const lines: string[] = [`Launch plan for ${state.city}: 15 weeks`, ""];
	for (let week = 1; week <= 15; week += 1) {
		const phase = phaseOf(week);
		const range = weekRangeLabel(state.startDate, week);
		const target = TARGETS[week - 1];
		lines.push(`WEEK ${week}${range ? ` (${range})` : ""} - ${phase.name}`);
		lines.push(`Targets: ${target.providersReady} providers ready, ${target.weeklyVisitors} visitors, ${target.weeklyBookings} bookings, ${target.followers} followers`);
		for (const task of TASKS.filter((entry) => entry.week === week)) {
			lines.push(`[${state.done[task.id] ? "x" : " "}] ${task.title}${task.priority === "must" ? "" : " (should)"}`);
			if (state.notes[task.id]) lines.push(`    Note: ${state.notes[task.id].replace(/\n/g, " ")}`);
		}
		lines.push("");
	}
	return lines.join("\n").trimEnd();
}

/** Everything as JSON: tasks with their status and notes, the milestones, and the weekly targets. */
export function planAsJson(state: PlanState): string {
	return JSON.stringify(
		{
			city: state.city,
			startDate: state.startDate || null,
			targets: TARGETS,
			milestones: MILESTONES.map((milestone) => ({
				id: milestone.id,
				week: milestone.week,
				title: milestone.title,
				criteria: milestone.criteria.map((text, index) => ({ text, met: Boolean(state.met[`${milestone.id}:${index}`]) })),
			})),
			tasks: TASKS.map((task) => ({
				id: task.id,
				week: task.week,
				category: CATEGORY_LABELS[task.category],
				priority: task.priority,
				owner: task.owner,
				title: task.title,
				done: Boolean(state.done[task.id]),
				...(state.notes[task.id] ? { note: state.notes[task.id] } : {}),
			})),
		},
		null,
		2,
	);
}
