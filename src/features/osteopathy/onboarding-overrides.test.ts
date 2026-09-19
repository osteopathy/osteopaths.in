import { describe, expect, it } from "vitest";
import { deriveFieldRecordDefaultValues } from "#/components/form/defaultvalue";
import { onboardingFields } from "./onboarding.form";
import {
	applyHiddenDefaults,
	applyOverridesToFields,
	filterVisibleSteps,
	listHideableFields,
	normalizeOverrides,
	parseOnboardingPayload,
	resolveHiddenValues,
	validateOverrides,
} from "./onboarding-overrides";

describe("listHideableFields", () => {
	it("describes each field from the real onboarding form", () => {
		const fields = listHideableFields();
		const careerStatus = fields.find((field) => field.key === "careerStatus");

		expect(careerStatus).toMatchObject({ kind: "single", required: true, label: "Current professional status" });
		expect(careerStatus?.items.map((item) => item.value)).toContain("solo_practice");
		expect(fields.find((field) => field.key === "patientGroups")?.kind).toBe("multiple");
		expect(fields.find((field) => field.key === "socialLinks")?.kind).toBe("list");
		expect(fields.find((field) => field.key === "primarySpecialization")?.kind).toBe("text");
	});
});

describe("validateOverrides", () => {
	it("accepts hiding an optional field without a default", () => {
		expect(validateOverrides({ studentStage: {}, testimonials: {} })).toBeNull();
	});

	it("rejects keys outside the whitelist", () => {
		expect(validateOverrides({ email: {} })).toMatch(/cannot be hidden/);
		expect(validateOverrides({ "address.city": {} })).toMatch(/cannot be hidden/);
	});

	it("requires a default to hide a required field", () => {
		expect(validateOverrides({ careerStatus: {} })).toMatch(/needs a default/);
		expect(validateOverrides({ careerStatus: { defaultValue: "solo_practice" } })).toBeNull();
	});

	it("lets a required field with its own built-in default be hidden", () => {
		expect(validateOverrides({ yearsOfExperience: {} })).toBeNull();
	});

	it("rejects defaults that are not among the field's options", () => {
		expect(validateOverrides({ careerStatus: { defaultValue: "astronaut" } })).toMatch(/one of its options/);
		expect(validateOverrides({ patientGroups: { defaultValue: ["adults", "nope"] } })).toMatch(/among its options/);
	});

	it("does not allow a default on a list field", () => {
		expect(validateOverrides({ socialLinks: { defaultValue: "x" } })).toMatch(/empty list/);
	});
});

describe("normalizeOverrides", () => {
	it("drops unknown keys and non-objects", () => {
		expect(normalizeOverrides({ careerStatus: { defaultValue: "student" }, email: {}, bogus: {} })).toEqual({
			careerStatus: { defaultValue: "student" },
		});
		expect(normalizeOverrides(null)).toEqual({});
		expect(normalizeOverrides([])).toEqual({});
	});
});

describe("resolveHiddenValues", () => {
	it("uses the pinned default, then the field's own default, else omits it", () => {
		expect(
			resolveHiddenValues({
				careerStatus: { defaultValue: "solo_practice" },
				yearsOfExperience: {},
				studentStage: {},
				socialLinks: {},
			}),
		).toEqual({ careerStatus: "solo_practice", yearsOfExperience: "1", socialLinks: [] });
	});
});

describe("applyHiddenDefaults", () => {
	it("overrides whatever the client sent for a hidden field", () => {
		const merged = applyHiddenDefaults(
			{ careerStatus: "solo_practice", professionalRole: "clinic_owner", fullName: "A" },
			{ professionalRole: { defaultValue: "other" } },
		);

		expect(merged).toMatchObject({ professionalRole: "other", careerStatus: "solo_practice", fullName: "A" });
	});

	it("removes a hidden field that has nothing to submit", () => {
		expect(applyHiddenDefaults({ primarySpecialization: "tampered" }, { primarySpecialization: {} })).not.toHaveProperty("primarySpecialization");
	});

	it("drops a hidden default whose own showIf is not satisfied", () => {
		const overrides = { studentStage: { defaultValue: "midway" } };

		expect(applyHiddenDefaults({ careerStatus: "solo_practice" }, overrides)).not.toHaveProperty("studentStage");
		expect(applyHiddenDefaults({ careerStatus: "student" }, overrides)).toMatchObject({ studentStage: "midway" });
	});

	it("evaluates showIf against other hidden defaults", () => {
		const merged = applyHiddenDefaults({}, { careerStatus: { defaultValue: "student" }, studentStage: { defaultValue: "midway" } });

		expect(merged).toMatchObject({ careerStatus: "student", studentStage: "midway" });
	});
});

describe("applyOverridesToFields", () => {
	it("swaps hidden leaves for hidden inputs, leaving the rest untouched", () => {
		const fields = applyOverridesToFields(onboardingFields, { careerStatus: { defaultValue: "solo_practice" }, whatsappNumber: {} }) as Record<string, any>;

		expect(fields.careerStatus).toEqual({ type: "hidden", defaultValue: "solo_practice" });
		expect(fields.grpWhatsapp.whatsappNumber.type).toBe("hidden");
		expect(fields.professionalRole.type).toBe("native-select");
	});

	it("keeps hidden defaults in form state so showIf on other fields still works", () => {
		const fields = applyOverridesToFields(onboardingFields, { careerStatus: { defaultValue: "student" } });

		expect(deriveFieldRecordDefaultValues(fields)).toMatchObject({ careerStatus: "student" });
	});
});

describe("filterVisibleSteps", () => {
	const steps = [
		{ title: "Experience", paths: ["careerStatus", "studentStage", "primarySpecialization"] },
		{ title: "Contact", paths: ["grp0", "grpWhatsapp"] },
		{ title: "Credentials", paths: ["credentials"] },
	];

	it("removes hidden paths and partially-hidden groups stay", () => {
		const result = filterVisibleSteps(steps, onboardingFields, { studentStage: {}, whatsappNumber: {} });

		expect(result[0].paths).toEqual(["careerStatus", "primarySpecialization"]);
		expect(result[1].paths).toEqual(["grp0"]);
	});

	it("drops a step once everything in it is hidden", () => {
		const result = filterVisibleSteps(steps, onboardingFields, { credentials: {} });

		expect(result.map((step) => step.title)).toEqual(["Experience", "Contact"]);
	});
});

describe("parseOnboardingPayload", () => {
	async function issuePaths(raw: unknown, overrides: Parameters<typeof parseOnboardingPayload>[1]) {
		try {
			await parseOnboardingPayload(raw, overrides);
			return [];
		} catch (error) {
			return (JSON.parse((error as Error).message) as Array<{ path: string[] }>).map((issue) => issue.path[0]);
		}
	}

	it("reports missing required fields as JSON issues the form can map to fields", async () => {
		const paths = await issuePaths({}, {});

		expect(paths).toContain("careerStatus");
		expect(paths).toContain("professionalRole");
	});

	it("no longer requires a hidden field because the Service supplies its default", async () => {
		const paths = await issuePaths({}, { careerStatus: { defaultValue: "solo_practice" }, professionalRole: { defaultValue: "other" } });

		expect(paths).not.toContain("careerStatus");
		expect(paths).not.toContain("professionalRole");
		expect(paths).toContain("fullName");
	});
});
