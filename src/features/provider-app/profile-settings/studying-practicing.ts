/** Stage-of-training choices for "Are you studying?". Fixed for every Service. */
export const STUDENT_STAGE_ITEMS = [
	{ value: "entry_level", label: "Entry level" },
	{ value: "midway", label: "Midway through" },
	{ value: "final_year_internship", label: "Final year or internship" },
	{ value: "postgraduate_specialization", label: "Postgraduate or specialization" },
	{ value: "other", label: "Other" },
];

type CareerStatus = "student" | "solo_practice" | "clinic_or_group" | "studying_and_practicing";

/**
 * "Are you studying?" and "Are you practicing?" are stored in the existing
 * career status, so no new columns are needed. Both can be yes.
 */
export function resolveStudyingAndPracticing(row: { careerStatus: string | null }) {
	const status = row.careerStatus;
	return {
		isStudying: status === "student" || status === "studying_and_practicing",
		isPracticing: status === "solo_practice" || status === "clinic_or_group" || status === "studying_and_practicing",
	};
}

/** The career status that stores the two answers. Practicing in a solo setting is `solo_practice`; any other setting is `clinic_or_group`. */
export function careerStatusFromAnswers(values: { isStudying: boolean; isPracticing: boolean; practiceContext: string | null }): CareerStatus | null {
	if (values.isStudying && values.isPracticing) return "studying_and_practicing";
	if (values.isStudying) return "student";
	if (values.isPracticing) return values.practiceContext === "solo_private_practice" ? "solo_practice" : "clinic_or_group";
	return null;
}

/** The stage and practice setting only mean something while their question is answered yes. */
export function clearUnansweredFollowUps<T extends { isStudying: boolean; isPracticing: boolean; studentStage: string | null; practiceContext: string | null }>(
	values: T,
): T {
	return {
		...values,
		studentStage: values.isStudying ? values.studentStage : null,
		practiceContext: values.isPracticing ? values.practiceContext : null,
	};
}
