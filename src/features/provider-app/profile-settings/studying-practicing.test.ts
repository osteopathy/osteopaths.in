import { describe, expect, it } from "vitest";
import { clearUnansweredFollowUps, resolveStudyingAndPracticing } from "./studying-practicing";

describe("resolveStudyingAndPracticing", () => {
	it.each([
		["student", { isStudying: true, isPracticing: false }],
		["solo_practice", { isStudying: false, isPracticing: true }],
		["clinic_or_group", { isStudying: false, isPracticing: true }],
		["studying_and_practicing", { isStudying: true, isPracticing: true }],
		[null, { isStudying: false, isPracticing: false }],
	])("reads the old career status %s as the new answers", (careerStatus, expected) => {
		expect(resolveStudyingAndPracticing({ isStudying: false, isPracticing: false, careerStatus })).toEqual(expected);
	});

	it("keeps an explicit yes the provider has already saved", () => {
		expect(resolveStudyingAndPracticing({ isStudying: true, isPracticing: true, careerStatus: null })).toEqual({
			isStudying: true,
			isPracticing: true,
		});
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
