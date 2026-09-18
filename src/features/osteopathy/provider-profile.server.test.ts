import { describe, expect, it, vi } from "vitest";

process.env.DATABASE_URL ??= "http://localhost";
process.env.DATABASE_AUTH_TOKEN ??= "test";

const { serviceSlugExistsMock, findFirstMock, updateMock, requireOsteopathyProviderMock } = vi.hoisted(() => ({
	serviceSlugExistsMock: vi.fn(async (slug: string) => slug === "reserved-service"),
	findFirstMock: vi.fn(async (): Promise<{ id: string; username: string } | undefined> => ({ id: "provider-1", username: "old-username" })),
	updateMock: vi.fn(),
	requireOsteopathyProviderMock: vi.fn(async () => ({ providerId: "provider-1" })),
}));

vi.mock("#/lib/service-registry.server", () => ({
	serviceSlugExists: serviceSlugExistsMock,
}));

vi.mock("#/features/provider-app/provider-access.server", () => ({
	requireOsteopathyProvider: requireOsteopathyProviderMock,
}));

vi.mock("#/db", () => ({
	db: {
		query: {
			serviceProviderTable: {
				findFirst: findFirstMock,
			},
		},
		update: vi.fn(() => ({
			set: vi.fn(() => ({
				where: vi.fn(() => ({
					returning: updateMock,
				})),
			})),
		})),
	},
}));

const baseInput = {
	username: "reserved-service",
	visibilityType: "public",
	street: "1 Main St",
	city: "Metropolis",
	state: "State",
	country: "Country",
	supportPhone: "+10000000000",
	supportEmail: "provider@example.com",
	yearsOfExperience: 5,
	timezone: "UTC",
	opensAt: "09:00",
	closesAt: "17:00",
	workingDays: ["mon"],
	weeklyHours: [],
	approvalMode: "auto",
	otpVerificationEnabled: false,
	bookingDeliveryMode: "in_person",
	isPaymentCollectionEnabled: false,
	notifyVia: "email",
};

describe("updateMyOsteopathProfile", () => {
	it("rejects a username that collides with an existing Service slug", async () => {
		const { updateMyOsteopathProfile } = await import("./provider-profile.server");

		await expect(
			updateMyOsteopathProfile(new Headers(), "osteopathy", baseInput as never),
		).rejects.toThrow("This username is reserved for a service. Please choose another.");

		expect(serviceSlugExistsMock).toHaveBeenCalledWith("reserved-service");
		expect(updateMock).not.toHaveBeenCalled();
	});

	it("does not reject a username that is not a reserved Service slug", async () => {
		const { updateMyOsteopathProfile } = await import("./provider-profile.server");
		updateMock.mockResolvedValueOnce([{ id: "provider-1", username: "dr-jane" }]);
		findFirstMock.mockResolvedValueOnce({ id: "provider-1", username: "old-username" });
		findFirstMock.mockResolvedValueOnce(undefined);

		await expect(
			updateMyOsteopathProfile(new Headers(), "osteopathy", { ...baseInput, username: "dr-jane" } as never),
		).resolves.toEqual({ ok: true, provider: { id: "provider-1", username: "dr-jane" } });

		expect(serviceSlugExistsMock).toHaveBeenCalledWith("dr-jane");
	});
});
