import type { ScheduleWindow } from "./types";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

function validateWindow(window: ScheduleWindow, kind: "weekly" | "date") {
	if (!window.disabled && !window.locationId.trim()) throw new Error("Choose a Practice location for every open Schedule window.");
	if (kind === "weekly" && !weekdays.includes(window.weekday as (typeof weekdays)[number])) throw new Error("Choose a valid weekday.");
	if (kind === "date" && (!window.date || !/^\d{4}-\d{2}-\d{2}$/.test(window.date))) throw new Error("Choose a valid override date.");
	if (window.disabled) {
		if (window.startTime || window.endTime) throw new Error("A closed date cannot include hours.");
		return;
	}
	if (!window.startTime || !window.endTime || !timePattern.test(window.startTime) || !timePattern.test(window.endTime) || window.startTime >= window.endTime) {
		throw new Error("Each Schedule window needs a valid start time before its end time.");
	}
}

export function validateScheduleWindows(weeklyWindows: ScheduleWindow[], dateOverrides: ScheduleWindow[]) {
	for (const window of weeklyWindows) validateWindow(window, "weekly");
	for (const window of dateOverrides) validateWindow(window, "date");
	const validateIntervals = (windows: ScheduleWindow[], key: (window: ScheduleWindow) => string) => {
		const groups = new Map<string, ScheduleWindow[]>();
		for (const window of windows) {
			const group = key(window);
			groups.set(group, [...(groups.get(group) ?? []), window]);
		}
		for (const [group, values] of groups) {
			const closed = values.filter((window) => window.disabled);
			if (closed.length && closed.length !== values.length) throw new Error(`${group} cannot mix a closure with open windows.`);
			if (closed.length > 1) throw new Error(`${group} can have only one closure.`);
			const open = values.filter((window) => !window.disabled).sort((a, b) => a.startTime!.localeCompare(b.startTime!));
			for (let index = 1; index < open.length; index += 1) {
				if (open[index - 1].endTime! > open[index].startTime!) throw new Error(`${group} contains overlapping Schedule windows.`);
			}
		}
	};
	validateIntervals(weeklyWindows, (window) => window.weekday!);
	validateIntervals(dateOverrides, (window) => window.date!);
}
