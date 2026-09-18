import { describe, expect, it, vi } from "vitest";
import { selectPublicSocialLinks } from "./public-social-links";
import { extractSqlParamValues } from "#/test-support/extract-sql-params";

const { fakeDb, capturedConditions } = vi.hoisted(() => {
	const capturedConditions: unknown[] = [];
	let queryIndex = 0;
	const provider = {
		id: "provider-1",
		serviceId: "osteopathy",
		username: "rajas-chaudhari",
		visibilityType: "public",
		profilePhotoUrl: null,
		description: null,
		placeName: "Rajas Chaudhari",
		street: "Main Street",
		city: "Pune",
		state: "Maharashtra",
		country: "India",
		supportPhone: null,
		whatsappNumber: null,
		supportEmail: null,
		yearsOfExperience: null,
		rating: null,
		bookingLink: null,
		googleMapLink: null,
		opensAt: null,
		closesAt: null,
		workingDays: null,
		timezone: "Asia/Kolkata",
		approvalMode: "auto_approve",
		bookingDeliveryMode: "platform",
	};

	const query = (rows: unknown[]) => {
		const chain = {
			from: () => chain,
			innerJoin: () => chain,
			leftJoin: () => chain,
			where: (condition: unknown) => {
				capturedConditions.push(condition);
				return chain;
			},
			orderBy: () => chain,
			limit: () => chain,
			offset: () => chain,
			then: (resolve: (value: unknown[]) => unknown) => resolve(rows),
		};
		return chain;
	};

	return {
		capturedConditions,
		fakeDb: {
			select: () => query(queryIndex++ === 0 ? [provider] : []),
		},
	};
});

vi.mock("#/db", () => ({ db: fakeDb }));

describe("selectPublicSocialLinks", () => {
	it("returns only supported social links in persisted order", () => {
		expect(
			selectPublicSocialLinks([
				{ platform: "facebook", url: "https://facebook.com/clinic" },
				{ platform: "website", url: "https://clinic.example" },
				{ platform: "instagram", url: "https://instagram.com/clinic" },
				{ platform: "linkedin", url: "https://linkedin.com/company/clinic" },
			]),
		).toEqual([
			{ platform: "facebook", url: "https://facebook.com/clinic" },
			{ platform: "instagram", url: "https://instagram.com/clinic" },
			{ platform: "linkedin", url: "https://linkedin.com/company/clinic" },
		]);
	});

	it("omits unsupported protocols and blank URLs", () => {
		expect(
			selectPublicSocialLinks([
				{ platform: "instagram", url: "javascript:alert(1)" },
				{ platform: "facebook", url: "   " },
				{ platform: "linkedin", url: "https://linkedin.com/company/clinic" },
			]),
		).toEqual([{ platform: "linkedin", url: "https://linkedin.com/company/clinic" }]);
	});
});

describe("getOsteopathProfileByUsername", () => {
	it("loads fallback public profile stats when configured stat rows are absent", async () => {
		const { getOsteopathProfileByUsername } = await import("./directory.server");

		await expect(getOsteopathProfileByUsername("rajas-chaudhari")).resolves.toMatchObject({
			provider: { username: "rajas-chaudhari" },
			stats: expect.arrayContaining([
				expect.objectContaining({ key: "years_of_experience", label: "Years experience" }),
				expect.objectContaining({ key: "total_appointments", label: "Total appointments", value: "0" }),
				expect.objectContaining({ key: "total_testimonials", label: "Total testimonials", value: "0" }),
			]),
		});
	});

	it("resolves against whichever Service the provider belongs to, not a hardcoded slug, while still gating on Service-status visibility", async () => {
		const { getOsteopathProfileByUsername } = await import("./directory.server");
		capturedConditions.length = 0;

		await getOsteopathProfileByUsername("rajas-chaudhari");

		const params = extractSqlParamValues(capturedConditions.at(-1));
		expect(params).toEqual(expect.arrayContaining(["active", "retired"]));
		expect(params).not.toContain("osteopathy");
	});
});

describe("getOsteopathDirectory Service-status visibility", () => {
	it("scopes the directory to the requested Service slug and to active/retired Service status", async () => {
		const { getOsteopathDirectory } = await import("./directory.server");
		capturedConditions.length = 0;

		await getOsteopathDirectory("photography", {});

		const params = extractSqlParamValues(capturedConditions.at(-1));
		expect(params).toEqual(expect.arrayContaining(["photography", "active", "retired"]));
	});
});

describe("getPublicOsteopathUsernames Service-status visibility", () => {
	it("gates on active/retired Service status regardless of whether a slug is passed", async () => {
		const { getPublicOsteopathUsernames } = await import("./directory.server");
		capturedConditions.length = 0;

		await getPublicOsteopathUsernames();

		const params = extractSqlParamValues(capturedConditions.at(-1));
		expect(params).toEqual(expect.arrayContaining(["active", "retired"]));
	});

	it("additionally scopes to a Service slug when one is passed", async () => {
		const { getPublicOsteopathUsernames } = await import("./directory.server");
		capturedConditions.length = 0;

		await getPublicOsteopathUsernames("osteopathy");

		const params = extractSqlParamValues(capturedConditions.at(-1));
		expect(params).toEqual(expect.arrayContaining(["osteopathy", "active", "retired"]));
	});
});
