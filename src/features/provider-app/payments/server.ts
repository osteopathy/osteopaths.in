import { and, asc, eq, gte, like, lt } from "drizzle-orm";
import { db } from "#/db";
import { serviceProviderAppointmentTable, serviceProviderPaymentTable } from "#/db/schema";
import { requireOsteopathyProvider } from "../provider-access.server";

export type PaymentStatus = "pending" | "captured" | "failed" | "refunded";

export type PaymentListFilters = {
	from?: string;
	to?: string;
	status?: PaymentStatus;
	search?: string;
};

export type PaymentRecord = {
	id: string;
	appointmentId: string;
	clientId: string | null;
	clientName: string;
	clientEmail: string | null;
	clientPhone: string;
	appointmentStartAt: Date;
	appointmentStatus: string;
	offeringName: string | null;
	amount: number;
	discountAmount: number;
	currency: string;
	status: PaymentStatus;
	provider: string | null;
	providerReference: string | null;
	capturedAt: Date | null;
	createdAt: Date;
};

function dateBoundary(value: string | undefined, endOfDay = false) {
	if (!value) return undefined;
	const timestamp = Date.parse(`${value}T00:00:00.000Z`);
	if (!Number.isFinite(timestamp)) throw new Error("Payment dates must use YYYY-MM-DD format.");
	return new Date(timestamp + (endOfDay ? 24 * 60 * 60 * 1000 : 0));
}

export async function listPayments(headers: Headers, serviceSlug: string, filters: PaymentListFilters = {}): Promise<PaymentRecord[]> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const from = dateBoundary(filters.from);
	const to = dateBoundary(filters.to, true);
	if (from && to && from >= to) throw new Error("The payment start date must be before the end date.");

	const conditions = [eq(serviceProviderPaymentTable.serviceProviderId, providerId)];
	if (filters.status) conditions.push(eq(serviceProviderPaymentTable.status, filters.status));
	const search = filters.search?.trim();
	if (search) conditions.push(like(serviceProviderAppointmentTable.patientName, `%${search}%`));
	if (from) conditions.push(gte(serviceProviderPaymentTable.createdAt, from));
	if (to) conditions.push(lt(serviceProviderPaymentTable.createdAt, to));

	const rows = await db
		.select({ payment: serviceProviderPaymentTable, appointment: serviceProviderAppointmentTable })
		.from(serviceProviderPaymentTable)
		.innerJoin(serviceProviderAppointmentTable, eq(serviceProviderAppointmentTable.id, serviceProviderPaymentTable.appointmentId))
		.where(and(...conditions))
		.orderBy(asc(serviceProviderPaymentTable.createdAt));

	return rows.map(({ payment, appointment }) => ({
		id: payment.id,
		appointmentId: payment.appointmentId,
		clientId: appointment.clientId,
		clientName: appointment.patientName,
		clientEmail: appointment.patientEmail,
		clientPhone: appointment.patientPhone,
		appointmentStartAt: appointment.startAt,
		appointmentStatus: appointment.status,
		offeringName: appointment.offeringSnapshot?.name ?? null,
		amount: payment.amount,
		discountAmount: payment.discountAmount,
		currency: payment.currency,
		status: payment.status,
		provider: payment.provider,
		providerReference: payment.providerReference,
		capturedAt: payment.capturedAt,
		createdAt: payment.createdAt,
	}));
}
