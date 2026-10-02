/** Stage-of-training choices for "Are you studying?". Fixed for every Service. */
export const STUDENT_STAGE_ITEMS = [
	{ value: "entry_level", label: "Entry level" },
	{ value: "midway", label: "Midway through" },
	{ value: "final_year_internship", label: "Final year or internship" },
	{ value: "postgraduate_specialization", label: "Postgraduate or specialization" },
	{ value: "other", label: "Other" },
];

const STUDYING_STATUSES = ["student", "studying_and_practicing"];
const PRACTICING_STATUSES = ["solo_practice", "clinic_or_group", "studying_and_practicing"];

/**
 * "Are you studying?" and "Are you practicing?" replace the single career
 * status. Profiles saved before the change carry only the old career status,
 * so it is read as the answer until the provider saves the new questions.
 */
export function resolveStudyingAndPracticing(row: {
	isStudying: boolean;
	isPracticing: boolean;
	careerStatus: string | null;
}) {
	return {
		isStudying: row.isStudying || (row.careerStatus !== null && STUDYING_STATUSES.includes(row.careerStatus)),
		isPracticing: row.isPracticing || (row.careerStatus !== null && PRACTICING_STATUSES.includes(row.careerStatus)),
	};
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
