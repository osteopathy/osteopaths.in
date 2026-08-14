import { describe, expect, it, vi } from "vitest";
import { selectPublicSocialLinks } from "./public-social-links";

const { fakeDb } = vi.hoisted(() => {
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
			where: () => chain,
			orderBy: () => chain,
			limit: () => chain,
			then: (resolve: (value: unknown[]) => unknown) => resolve(rows),
		};
		return chain;
	};

	return {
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
});
