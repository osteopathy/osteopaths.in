import { describe, expect, it } from "vitest";

process.env.DATABASE_URL ??= "http://localhost";
process.env.DATABASE_AUTH_TOKEN ??= "test";

const { resolveMyServices } = await import("./my-services.server");

const services = [
	{ id: "s-osteo", name: "Osteopathy", slug: "osteopathy", status: "active" as const },
	{ id: "s-physio", name: "Physiotherapy", slug: "physiotherapy", status: "active" as const },
	{ id: "s-naturo", name: "Naturopathy", slug: "naturopathy", status: "active" as const },
	{ id: "s-acu", name: "Acupuncture", slug: "acupuncture", status: "retired" as const },
	{ id: "s-cst", name: "Craniosacral", slug: "craniosacral", status: "deactivated" as const },
	{ id: "s-draft", name: "Draft", slug: "draft", status: "draft" as const },
];

function membershipBySlug(entries: ReturnType<typeof resolveMyServices>) {
	return Object.fromEntries(entries.map((entry) => [entry.slug, entry.membership]));
}

describe("resolveMyServices", () => {
	it("classifies provider, pending, rejected and available Services", () => {
		const entries = resolveMyServices({
			services,
			providerServiceIds: new Set(["s-osteo"]),
			applications: [
				{ serviceId: "s-physio", status: "pending" },
				{ serviceId: "s-naturo", status: "rejected" },
			],
		});

		expect(membershipBySlug(entries)).toEqual({
			osteopathy: "provider",
			physiotherapy: "pending",
			naturopathy: "rejected",
		});
	});

	it("offers only `active` Services the User hasn't applied to", () => {
		const entries = resolveMyServices({ services, providerServiceIds: new Set(), applications: [] });

		expect(membershipBySlug(entries)).toEqual({
			osteopathy: "available",
			physiotherapy: "available",
			naturopathy: "available",
		});
	});

	it("keeps a provider's own retired/deactivated Service so they can still switch to it", () => {
		const entries = resolveMyServices({
			services,
			providerServiceIds: new Set(["s-acu", "s-cst"]),
			applications: [],
		});

		expect(membershipBySlug(entries)).toMatchObject({ acupuncture: "provider", craniosacral: "provider" });
		expect(entries.some((entry) => entry.slug === "draft")).toBe(false);
	});

	it("treats an approved application without a provider row as pending, never as available", () => {
		const entries = resolveMyServices({
			services,
			providerServiceIds: new Set(),
			applications: [{ serviceId: "s-osteo", status: "approved" }],
		});

		expect(membershipBySlug(entries).osteopathy).toBe("pending");
	});
});
