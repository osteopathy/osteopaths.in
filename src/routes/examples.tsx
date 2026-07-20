import Form from "#/components/form";
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";

export const Route = createFileRoute("/examples")({
	component: ExamplesPage,
});

type ResolverStats = {
	items: number;
	defaultValue: number;
	validator: number;
};

function wait<T>(value: T, ms = 450) {
	return new Promise<T>((resolve) => {
		window.setTimeout(() => resolve(value), ms);
	});
}

function ExamplesPage() {
	const [legacySubmission, setLegacySubmission] = useState<unknown>(null);
	const [modernSubmission, setModernSubmission] = useState<unknown>(null);
	const [stats, setStats] = useState<ResolverStats>({
		items: 0,
		defaultValue: 0,
		validator: 0,
	});

	const bumpStat = useCallback((key: keyof ResolverStats) => {
		setStats((current) => ({
			...current,
			[key]: current[key] + 1,
		}));
	}, []);

	const loadTracks = useCallback(async () => {
		bumpStat("items");

		return wait(
			[
				{ label: "Async Systems", value: "async-systems" },
				{ label: "Mentoring Ops", value: "mentoring-ops" },
				{ label: "Student Support", value: "student-support" },
			],
			550,
		);
	}, [bumpStat]);

	const loadLearnerName = useCallback(async () => {
		bumpStat("defaultValue");
		return wait("Grace Hopper", 350);
	}, [bumpStat]);

	const validateMentorCode = useCallback(async (value: unknown) => {
		bumpStat("validator");

		const normalizedValue = String(value ?? "")
			.trim()
			.toUpperCase();

		return wait(
			normalizedValue === "ALPHA-42"
				? undefined
				: "Use ALPHA-42 to pass async validation.",
			250,
		);
	}, [bumpStat]);

	const legacyFields = useMemo(
		() => ({
			fullName: {
				type: "text" as const,
				label: "Full name",
				required: true,
				minLength: 3,
				validateOn: ["blur", "submit"] as const,
				description: "Basic sync validation with a required minimum length.",
			},
			role: {
				type: "radio-group" as const,
				label: "Role",
				required: true,
				defaultValue: "teacher",
				items: [
					{ label: "Teacher", value: "teacher" },
					{ label: "Assistant", value: "assistant" },
				],
			},
			needsMentor: {
				type: "checkbox" as const,
				label: "Needs mentor matching",
			},
			mentorNotes: {
				type: "textarea" as const,
				label: "Mentor notes",
				description: "Legacy showIf example with sync validation.",
				showIf: ["needsMentor", "eq", true] as const,
				required: "Add mentor notes before submitting.",
				minLength: 10,
				validateOn: "submit" as const,
			},
		}),
		[],
	);

	const modernFields = useMemo(
		() => ({
			learnerName: {
				type: "text" as const,
				label: "Learner name",
				description: "Lazy async default. Typing should not re-trigger it.",
				defaultValue: loadLearnerName,
				required: true,
				validateOn: "blur" as const,
			},
			track: {
				type: "select" as const,
				label: "Track",
				description: "Async items loader. It should resolve once for the mounted field.",
				items: loadTracks,
				required: true,
				linked: ({ value }) => [
					{ path: "specialTopic", value: "" },
					{ path: "mentorCode", value: "" },
					{ path: "trackSummary", value: value ? `Selected ${String(value)}` : "" },
				],
			},
			specialTopic: {
				type: "text" as const,
				label: "Special topic",
				description: "Visible only for the Async Systems track.",
				showIf: ["track", "eq", "async-systems"] as const,
				required: "Add a special topic for Async Systems.",
				minLength: 4,
				validateOn: "blur" as const,
			},
			mentorCode: {
				type: "text" as const,
				label: "Mentor code",
				description: "Async validation runs on change. Use ALPHA-42.",
				showIf: ["track", "isNotEmpty", ""] as const,
				validator: validateMentorCode,
				validateOn: "change" as const,
			},
			trackSummary: {
				type: "textarea" as const,
				label: "Track summary",
				description: "Linked field updates when the track changes.",
				showIf: ["track", "isNotEmpty", ""] as const,
			},
		}),
		[loadLearnerName, loadTracks, validateMentorCode],
	);

	return (
		<main className="page-wrap px-4 py-12">
			<section className="island-shell rounded-2xl p-6 sm:p-8">
				<p className="island-kicker mb-2">Form Examples</p>
				<h1 className="display-title mb-3 text-4xl font-bold text-(--sea-ink) sm:text-5xl">
					Manual coverage for legacy and enhanced form behavior.
				</h1>
				<p className="m-0 max-w-3xl text-base leading-8 text-(--sea-ink-soft)">
					Use this page to exercise async items, lazy defaults, linked fields,
					showIf logic, and validation. The counters in the enhanced example are
					there to confirm that typing does not restart async item or default
					loaders.
				</p>
			</section>

			<section className="mt-8 grid gap-8 lg:grid-cols-2">
				<ExampleCard
					title="Legacy Feature Set"
					description="Static defaults, sync validation, radio groups, and conditional visibility."
				>
					<ul className="mb-5 list-disc space-y-2 pl-5 text-sm text-(--sea-ink-soft)">
						<li>Enable mentor matching to reveal the showIf textarea.</li>
						<li>Submit without mentor notes to see legacy validation behavior.</li>
					</ul>
					<Form
						fields={legacyFields}
						onSubmit={(data) => {
							setLegacySubmission(data);
						}}
					/>
					<ResultPanel title="Legacy submit payload" value={legacySubmission} />
				</ExampleCard>

				<ExampleCard
					title="Enhanced Feature Set"
					description="Async items, lazy defaults, linked updates, showIf, and async validation."
				>
					<div className="mb-5 grid gap-3 sm:grid-cols-3">
						<StatPill label="Item loads" value={stats.items} />
						<StatPill label="Default loads" value={stats.defaultValue} />
						<StatPill label="Validator runs" value={stats.validator} />
					</div>
					<ul className="mb-5 list-disc space-y-2 pl-5 text-sm text-(--sea-ink-soft)">
						<li>Type in learner name; the default-load counter should stay stable.</li>
						<li>Open track once; the item-load counter should not climb on unrelated typing.</li>
						<li>Pick Async Systems to reveal Special topic without immediate validation noise.</li>
						<li>Change track to reset mentor code and rewrite track summary via linked fields.</li>
						<li>Enter a mentor code other than ALPHA-42 to see async validation.</li>
					</ul>
					<Form
						fields={modernFields}
						onSubmit={(data) => {
							setModernSubmission(data);
						}}
					/>
					<ResultPanel title="Enhanced submit payload" value={modernSubmission} />
				</ExampleCard>
			</section>
		</main>
	);
}

function ExampleCard({
	title,
	description,
	children,
}: {
	title: string;
	description: string;
	children: React.ReactNode;
}) {
	return (
		<section className="island-shell rounded-2xl p-6">
			<h2 className="mb-2 text-2xl font-semibold text-(--sea-ink)">{title}</h2>
			<p className="mb-6 text-sm text-(--sea-ink-soft)">{description}</p>
			{children}
		</section>
	);
}

function ResultPanel({ title, value }: { title: string; value: unknown }) {
	return (
		<div className="mt-6 rounded-2xl border border-[rgba(0,0,0,0.08)] bg-white/55 p-4">
			<p className="mb-2 text-sm font-semibold text-(--sea-ink)">{title}</p>
			<pre className="m-0 overflow-x-auto text-xs leading-6 text-(--sea-ink-soft)">
				{JSON.stringify(value, null, 2) ?? "null"}
			</pre>
		</div>
	);
}

function StatPill({ label, value }: { label: string; value: number }) {
	return (
		<div className="rounded-2xl border border-[rgba(0,0,0,0.08)] bg-white/55 p-3">
			<p className="m-0 text-xs uppercase tracking-[0.18em] text-(--sea-ink-soft)">
				{label}
			</p>
			<p className="mt-2 text-2xl font-semibold text-(--sea-ink)">{value}</p>
		</div>
	);
}
