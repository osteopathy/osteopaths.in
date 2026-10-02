import { and, asc, eq, gte, like, lt } from "drizzle-orm";
import { db } from "#/db";
import { serviceProviderAppointmentTable, serviceProviderPaymentTable, serviceProviderTable } from "#/db/schema";
import { dayRangeInZone } from "#/features/osteopathy/calendar-date";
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

export async function listPayments(headers: Headers, serviceSlug: string, filters: PaymentListFilters = {}): Promise<PaymentRecord[]> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	// Days are the provider's days, in the provider's own time zone.
	const provider = await db.query.serviceProviderTable.findFirst({ where: eq(serviceProviderTable.id, providerId), columns: { timezone: true } });
	if (!provider) throw new Error("Provider not found.");
	const { from, to } = dayRangeInZone(filters, provider.timezone, "Payment");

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
