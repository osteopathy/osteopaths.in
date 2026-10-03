import { addDaysToCalendarDate, isCalendarDate } from "#/features/osteopathy/calendar-date";

export type OutreachInputs = {
	/** Providers ready by the end of the plan. */
	target: number;
	/** Providers who already exist and are being brought up to ready. */
	existing: number;
	/** Weeks left to recruit in. */
	outreachWeeks: number;
	/** Share of new providers who arrive by introduction, with no cold outreach, from 0 to 1. */
	referralShare: number;
	contactToReply: number;
	replyToDemo: number;
	demoToApply: number;
	applyToLive: number;
};

export const DEFAULT_OUTREACH: OutreachInputs = {
	target: 100,
	existing: 24,
	outreachWeeks: 12,
	referralShare: 0.3,
	contactToReply: 0.4,
	replyToDemo: 0.6,
	demoToApply: 0.6,
	applyToLive: 0.85,
};

const RANGES: Record<keyof OutreachInputs, [number, number]> = {
	target: [1, 5000],
	existing: [0, 5000],
	outreachWeeks: [1, 52],
	referralShare: [0, 0.95],
	contactToReply: [0.01, 1],
	replyToDemo: [0.01, 1],
	demoToApply: [0.01, 1],
	applyToLive: [0.01, 1],
};

/** Reads saved or typed inputs, keeping each number inside a sensible range and falling back to the default. */
export function normalizeOutreach(raw: unknown): OutreachInputs {
	const result = { ...DEFAULT_OUTREACH };
	if (!raw || typeof raw !== "object") return result;
	for (const key of Object.keys(RANGES) as Array<keyof OutreachInputs>) {
		const value = (raw as Record<string, unknown>)[key];
		if (typeof value !== "number" || !Number.isFinite(value)) continue;
		const [low, high] = RANGES[key];
		result[key] = Math.min(high, Math.max(low, value));
	}
	return result;
}

export type OutreachResult = {
	/** Providers to add beyond the ones who already exist. */
	newProviders: number;
	fromReferrals: number;
	fromOutreach: number;
	/** The share of cold contacts that end up live. */
	conversion: number;
	contactsTotal: number;
	contactsPerWeek: number;
	repliesPerWeek: number;
	demosPerWeek: number;
	applicationsPerWeek: number;
	wentLivePerWeek: number;
	referralsPerWeek: number;
};

const oneDecimal = (value: number) => Math.round(value * 10) / 10;

/** How many people to contact each week to reach the target, given the conversion at each step. */
export function outreachMath(input: OutreachInputs): OutreachResult {
	const inputs = normalizeOutreach(input);
	const newProviders = Math.max(0, inputs.target - inputs.existing);
	const fromReferrals = newProviders * inputs.referralShare;
	const fromOutreach = newProviders - fromReferrals;
	const conversion = inputs.contactToReply * inputs.replyToDemo * inputs.demoToApply * inputs.applyToLive;
	const contactsTotal = Math.ceil(fromOutreach / conversion);
	const weeks = inputs.outreachWeeks;
	const contactsPerWeek = Math.ceil(contactsTotal / weeks);
	const repliesPerWeek = contactsPerWeek * inputs.contactToReply;
	const demosPerWeek = repliesPerWeek * inputs.replyToDemo;
	const applicationsPerWeek = demosPerWeek * inputs.demoToApply;
	return {
		newProviders,
		fromReferrals: Math.round(fromReferrals),
		fromOutreach: Math.round(fromOutreach),
		conversion,
		contactsTotal,
		contactsPerWeek,
		repliesPerWeek: oneDecimal(repliesPerWeek),
		demosPerWeek: oneDecimal(demosPerWeek),
		applicationsPerWeek: oneDecimal(applicationsPerWeek),
		wentLivePerWeek: oneDecimal(applicationsPerWeek * inputs.applyToLive),
		referralsPerWeek: oneDecimal(fromReferrals / weeks),
	};
}

// ------------------------------------------------------------------------ dates

const DAY_LABEL = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/** A calendar day as "Mon 12 Oct". No time zone is involved: it is only a day on the wall. */
export function dayLabel(date: string): string {
	return DAY_LABEL.format(new Date(`${date}T00:00:00Z`));
}

/** The first day of a plan week, given the day week 1 starts. Null until a start day is chosen. */
export function weekStart(startDate: string, week: number): string | null {
	if (!isCalendarDate(startDate)) return null;
	return addDaysToCalendarDate(startDate, (week - 1) * 7);
}

export function weekRangeLabel(startDate: string, week: number): string | null {
	const first = weekStart(startDate, week);
	if (!first) return null;
	return `${dayLabel(first)} to ${dayLabel(addDaysToCalendarDate(first, 6))}`;
}

/** Which plan week a day falls in, from 1 to 15. Null before the plan starts, after it ends, or with no start day. */
export function currentWeek(startDate: string, today: string): number | null {
	if (!isCalendarDate(startDate) || !isCalendarDate(today)) return null;
	const days = Math.floor((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${startDate}T00:00:00Z`)) / 86_400_000);
	if (days < 0) return null;
	const week = Math.floor(days / 7) + 1;
	return week <= 15 ? week : null;
}
