import Form from "#/components/form";
import type { FieldRecord, FlattenInferFieldValue } from "#/components/form/config";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/examples/")({
	component: ExamplesPage,
});

const legacyFields = {
	fullName: {
		type: "text",
		label: "Full name",
		required: true,
		minLength: 3,
		validateOn: ["blur", "submit"],
		defaultValue: async () => {
			await wait(350);
			return "Ada Lovelace";
		},
	},
	role: {
		type: "select",
		label: "Role",
		required: true,
		items: async () => {
			await wait(450);
			return [
				{ label: "Teacher", value: "teacher" },
				{ label: "Coordinator", value: "coordinator" },
				{ label: "Volunteer", value: "volunteer" },
			];
		},
		defaultValue: async () => {
			await wait(200);
			return "teacher";
		},
	},
	mentorEmail: {
		type: "text",
		label: "Mentor email",
		description: "Visible only when the async role resolves to Teacher.",
		showIf: ["role", "eq", "teacher"],
		pattern: {
			value: /^\S+@\S+\.\S+$/,
			message: "Enter a valid email address.",
		},
		validateOn: ["blur", "submit"],
	},
	username: {
		type: "text",
		label: "Username",
		description: "Async validator rejects reserved usernames.",
		validateOn: "blur",
		validator: async (value) => {
			await wait(250);

			if (String(value ?? "").trim().toLowerCase() === "admin") {
				return "The username admin is reserved.";
			}

			return undefined;
		},
	},
} satisfies FieldRecord;

const newFeatureFields = {
	country: {
		type: "select",
		label: "Country",
		required: true,
		items: [
			{ label: "India", value: "india" },
			{ label: "United States", value: "usa" },
			{ label: "Canada", value: "canada" },
		],
		linked: ({ value }) => {
			const presets: Record<string, { dialCode: string; summary: string }> = {
				india: {
					dialCode: "+91",
					summary: "India selected. State and district were cleared.",
				},
				usa: {
					dialCode: "+1",
					summary: "United States selected. State and district were cleared.",
				},
				canada: {
					dialCode: "+1",
					summary: "Canada selected. State and district were cleared.",
				},
			};

			const preset = presets[String(value ?? "")] ?? {
				dialCode: "",
				summary: "",
			};

			return [
				{ path: "state", value: "" },
				{ path: "district", value: "" },
				{ path: "dialCode", value: preset.dialCode },
				{ path: "selectionSummary", value: preset.summary },
			];
		},
	},
	state: {
		type: "text",
		label: "State / Province",
		description: "Changing country resets this field via linked updates.",
		showIf: ["country", "isNotEmpty", ""],
	},
	district: {
		type: "text",
		label: "District",
		showIf: ["state", "isNotEmpty", ""],
	},
	dialCode: {
		type: "text",
		label: "Dial code",
		description: "Auto-populated by the linked country field.",
	},
	selectionSummary: {
		type: "textarea",
		label: "Selection summary",
		description: "Linked updates write here when country changes.",
	},
	contacts: {
		type: "fieldlist",
		label: "Contacts",
		description: "The follow-up field below uses array-index showIf logic.",
		defaultValue: [{ email: "" }],
		minLength: 1,
		field: {
			type: "fieldset",
			label: "Contact",
			fields: {
				email: {
					type: "text",
					label: "Email",
					required: true,
					pattern: {
						value: /^\S+@\S+\.\S+$/,
						message: "Enter a valid email address.",
					},
					validateOn: ["blur", "submit"],
				},
			},
		},
	},
	firstContactFollowUp: {
		type: "text",
		label: "First contact follow-up",
		description: "Appears when contacts[0].email becomes non-empty.",
		showIf: ["contacts[0].email", "isNotEmpty", ""],
	},
} satisfies FieldRecord;

type LegacyValues = FlattenInferFieldValue<typeof legacyFields>;
type NewFeatureValues = FlattenInferFieldValue<typeof newFeatureFields>;

function ExamplesPage() {
	const [legacySubmit, setLegacySubmit] = useState<LegacyValues | null>(null);
	const [newFeatureSubmit, setNewFeatureSubmit] = useState<NewFeatureValues | null>(null);

	return (
		<main className="page-wrap px-4 py-12">
			<section className="island-shell rounded-2xl p-6 sm:p-8">
				<p className="island-kicker mb-2">Form Examples</p>
				<h1 className="display-title mb-3 text-4xl font-bold text-[var(--sea-ink)] sm:text-5xl">
					Manual test surface for the form system.
				</h1>
				<p className="m-0 max-w-3xl text-base leading-8 text-[var(--sea-ink-soft)]">
					Use this page to verify async loading, lazy default initialization,
					conditional visibility, linked field updates, array-index conditions,
					and validation behavior without wiring custom screens.
				</p>
			</section>

			<section className="mt-8 grid gap-6 lg:grid-cols-2">
				<article className="island-shell rounded-2xl p-6">
					<p className="island-kicker mb-2">Legacy Feature Set</p>
					<h2 className="mb-3 text-2xl font-semibold text-[var(--sea-ink)]">
						Async items, lazy defaults, showIf, and validation
					</h2>
					<p className="mb-5 text-sm leading-7 text-[var(--sea-ink-soft)]">
						Wait for the role and name fields to resolve, then blur Username with
						admin to trigger the async validator.
					</p>
					<Form
						className="flex flex-col gap-y-4"
						fields={legacyFields}
						onSubmit={(data) => {
							setLegacySubmit(data);
						}}
					/>
					<OutputPanel
						title="Last legacy submit"
						value={legacySubmit}
					/>
				</article>

				<article className="island-shell rounded-2xl p-6">
					<p className="island-kicker mb-2">New Feature Set</p>
					<h2 className="mb-3 text-2xl font-semibold text-[var(--sea-ink)]">
						Linked fields and array-index conditions
					</h2>
					<p className="mb-5 text-sm leading-7 text-[var(--sea-ink-soft)]">
						Change Country to watch linked updates reset and derive values. Fill
						the first contact email to reveal the follow-up field via
						contacts[0].email.
					</p>
					<Form
						className="flex flex-col gap-y-4"
						fields={newFeatureFields}
						onSubmit={(data) => {
							setNewFeatureSubmit(data);
						}}
					/>
					<OutputPanel
						title="Last new-feature submit"
						value={newFeatureSubmit}
					/>
				</article>
			</section>
		</main>
	);
}

function OutputPanel({
	title,
	value,
}: {
	title: string;
	value: Record<string, unknown> | null;
}) {
	return (
		<section className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--chip-bg)] p-4">
			<h3 className="mb-2 text-sm font-semibold uppercase tracking-[0.12em] text-[var(--sea-ink-soft)]">
				{title}
			</h3>
			<pre className="m-0 overflow-x-auto text-xs leading-6 text-[var(--sea-ink)]">
				{JSON.stringify(value, null, 2) ?? "null"}
			</pre>
		</section>
	);
}

function wait(ms: number) {
	return new Promise<void>((resolve) => {
		window.setTimeout(resolve, ms);
	});
}
