import { describe, expect, it } from "vitest";
import { careerStatusFromAnswers, clearUnansweredFollowUps, resolveStudyingAndPracticing } from "./studying-practicing";

describe("resolveStudyingAndPracticing", () => {
	it.each([
		["student", { isStudying: true, isPracticing: false }],
		["solo_practice", { isStudying: false, isPracticing: true }],
		["clinic_or_group", { isStudying: false, isPracticing: true }],
		["studying_and_practicing", { isStudying: true, isPracticing: true }],
		[null, { isStudying: false, isPracticing: false }],
	])("reads the career status %s as the two answers", (careerStatus, expected) => {
		expect(resolveStudyingAndPracticing({ careerStatus })).toEqual(expected);
	});
});

describe("careerStatusFromAnswers", () => {
	it("stores both answers in the existing career status and reads them back unchanged", () => {
		const cases = [
			{ isStudying: false, isPracticing: false, practiceContext: null },
			{ isStudying: true, isPracticing: false, practiceContext: null },
			{ isStudying: false, isPracticing: true, practiceContext: "solo_private_practice" },
			{ isStudying: false, isPracticing: true, practiceContext: "single_location_clinic" },
			{ isStudying: true, isPracticing: true, practiceContext: "hospital_medical_center" },
		];
		for (const answers of cases) {
			const status = careerStatusFromAnswers(answers);
			expect(resolveStudyingAndPracticing({ careerStatus: status })).toEqual({
				isStudying: answers.isStudying,
				isPracticing: answers.isPracticing,
			});
		}
	});

	it("uses solo practice only for a solo setting, and clinic or group for any other", () => {
		expect(careerStatusFromAnswers({ isStudying: false, isPracticing: true, practiceContext: "solo_private_practice" })).toBe("solo_practice");
		expect(careerStatusFromAnswers({ isStudying: false, isPracticing: true, practiceContext: "home_visits" })).toBe("clinic_or_group");
		expect(careerStatusFromAnswers({ isStudying: false, isPracticing: true, practiceContext: null })).toBe("clinic_or_group");
	});
});

describe("clearUnansweredFollowUps", () => {
	it("drops the stage and practice setting when their question is answered no", () => {
		expect(
			clearUnansweredFollowUps({ isStudying: false, isPracticing: false, studentStage: "midway", practiceContext: "solo_private_practice" }),
		).toMatchObject({ studentStage: null, practiceContext: null });
	});

	it("keeps them when answered yes", () => {
		expect(
			clearUnansweredFollowUps({ isStudying: true, isPracticing: true, studentStage: "midway", practiceContext: "solo_private_practice" }),
		).toMatchObject({ studentStage: "midway", practiceContext: "solo_private_practice" });
	});
});
