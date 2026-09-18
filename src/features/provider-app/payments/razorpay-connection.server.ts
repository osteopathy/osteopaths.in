import { and, eq, inArray } from "drizzle-orm";
import { db } from "#/db";
import { serviceProviderRazorpayConnectionTable, serviceProviderTable } from "#/db/schema";
import { requireOsteopathyProvider } from "#/features/provider-app/provider-access.server";
import { getRazorpayRouteEnvironment, type RazorpayRouteEnvironment } from "./razorpay-connection-environment";

export { getRazorpayRouteEnvironment };
export type RazorpayRouteConnectionStatus = "pending" | "active" | "suspended" | "disconnected" | "failed" | "not_connected";

export type RazorpayRouteConnectionStatusResponse = {
	environment: RazorpayRouteEnvironment;
	status: RazorpayRouteConnectionStatus;
	connectedAt: number | null;
	lastVerifiedAt: number | null;
	lastError: string | null;
	onlineCollectionEnabled: boolean;
	onboardingAvailable: false;
	fallback: "whatsapp";
};

export type RazorpayRouteOnboardingResponse = {
	available: false;
	reason: string;
};


function onboardingUnavailableReason(env: NodeJS.ProcessEnv = process.env) {
	const missingSecrets = ["RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET"].filter((name) => !env[name]?.trim());
	if (missingSecrets.length > 0) {
		return "Razorpay Route onboarding is unavailable because the server is not configured.";
	}
	return "Razorpay Route onboarding is unavailable until the approved Razorpay onboarding/OAuth contract is configured.";
}

export async function getRazorpayRouteConnectionStatus(headers: Headers, serviceSlug: string): Promise<RazorpayRouteConnectionStatusResponse> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const environment = getRazorpayRouteEnvironment(process.env);
	const [provider, connection] = await Promise.all([
		db.query.serviceProviderTable.findFirst({
			where: eq(serviceProviderTable.id, providerId),
			columns: { isPaymentCollectionEnabled: true },
		}),
		db.query.serviceProviderRazorpayConnectionTable.findFirst({
			where: and(
				eq(serviceProviderRazorpayConnectionTable.serviceProviderId, providerId),
				eq(serviceProviderRazorpayConnectionTable.environment, environment),
			),
			columns: { status: true, connectedAt: true, lastVerifiedAt: true, lastError: true },
		}),
	]);

	return {
		environment,
		status: connection?.status ?? "not_connected",
		connectedAt: connection?.connectedAt?.getTime() ?? null,
		lastVerifiedAt: connection?.lastVerifiedAt?.getTime() ?? null,
		lastError: connection?.lastError ?? null,
		onlineCollectionEnabled: provider?.isPaymentCollectionEnabled === true,
		onboardingAvailable: false,
		fallback: "whatsapp",
	};
}

export async function startRazorpayRouteOnboarding(headers: Headers, serviceSlug: string): Promise<RazorpayRouteOnboardingResponse> {
	await requireOsteopathyProvider(headers, serviceSlug);
	return { available: false, reason: onboardingUnavailableReason() };
}

export async function optOutOfRazorpayRoute(headers: Headers, serviceSlug: string): Promise<{ ok: true; status: "disconnected" }> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const environment = getRazorpayRouteEnvironment(process.env);

	await db.transaction(async (tx) => {
		await tx
			.update(serviceProviderRazorpayConnectionTable)
			.set({ status: "disconnected", disconnectedAt: new Date(), lastError: null })
			.where(and(
				eq(serviceProviderRazorpayConnectionTable.serviceProviderId, providerId),
				eq(serviceProviderRazorpayConnectionTable.environment, environment),
				inArray(serviceProviderRazorpayConnectionTable.status, ["pending", "active", "suspended", "failed"]),
			));

		const provider = await tx.query.serviceProviderTable.findFirst({
			where: eq(serviceProviderTable.id, providerId),
			columns: { paymentSettings: true },
		});
		const settings = provider?.paymentSettings;
		await tx.update(serviceProviderTable).set({
			bookingPaymentMode: "none",
			isPaymentCollectionEnabled: false,
			paymentSettings: {
				defaultTiming: settings?.defaultTiming ?? "before_session",
				activeProvider: null,
				providerConnected: settings?.providerConnected,
				settlementCurrency: settings?.settlementCurrency ?? "INR",
				payoutSchedule: settings?.payoutSchedule ?? "weekly",
				patientCancellationCutoffMinutes: settings?.patientCancellationCutoffMinutes ?? 60,
				noShowRefund: settings?.noShowRefund ?? false,
			},
		}).where(eq(serviceProviderTable.id, providerId));
	});

	return { ok: true, status: "disconnected" };
}
