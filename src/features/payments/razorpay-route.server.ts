import { and, eq, sql } from "drizzle-orm";

const RAZORPAY_API = "https://api.razorpay.com/v1";

type RazorpayFetch = typeof fetch;
const PUBLIC_PAYMENT_CAPABILITY_TTL_MS = 24 * 60 * 60_000;
const PUBLIC_RECEIPT_CAPABILITY_TTL_MS = 30 * 24 * 60 * 60_000;

function capabilitySecret() {
	const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
	if (!secret) return null;
	return secret;
}

function encodeCapability(value: string) {
	return btoa(value).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function decodeCapability(value: string) {
	try {
		return atob(value.replaceAll("-", "+").replaceAll("_", "/"));
	} catch {
		return null;
	}
}

export async function createPublicPaymentCapability(appointmentId: string, now = Date.now()) {
	const secret = capabilitySecret();
	if (!secret) return null;
	const expiresAt = now + PUBLIC_PAYMENT_CAPABILITY_TTL_MS;
	const payload = `${appointmentId}.${expiresAt}`;
	const signature = hex(await hmacSha256(secret, payload));
	return `${encodeCapability(payload)}.${signature}`;
}

export async function createPublicReceiptCapability(receiptId: string, now = Date.now()) {
	const secret = capabilitySecret();
	if (!secret) return null;
	const expiresAt = now + PUBLIC_RECEIPT_CAPABILITY_TTL_MS;
	const payload = `${receiptId}.${expiresAt}`;
	const signature = hex(await hmacSha256(secret, payload));
	return `${encodeCapability(payload)}.${signature}`;
}

export async function verifyPublicReceiptCapability(token: string, receiptId: string, now = Date.now()) {
	const secret = capabilitySecret();
	const [encodedPayload, signature] = token.split(".");
	const payload = encodedPayload ? decodeCapability(encodedPayload) : null;
	if (!secret || !payload || !signature) return false;
	const [tokenReceiptId, expiresAtValue] = payload.split(".");
	const expiresAt = Number(expiresAtValue);
	if (tokenReceiptId !== receiptId || !Number.isSafeInteger(expiresAt) || expiresAt < now) return false;
	const expected = await hmacSha256(secret, payload);
	const actual = decodeHex(signature);
	return actual !== null && constantTimeEqual(expected, actual);
}

export async function verifyPublicPaymentCapability(token: string, appointmentId: string, now = Date.now()) {
	const secret = capabilitySecret();
	const [encodedPayload, signature] = token.split(".");
	const payload = encodedPayload ? decodeCapability(encodedPayload) : null;
	if (!secret || !payload || !signature) return false;
	const [tokenAppointmentId, expiresAtValue] = payload.split(".");
	const expiresAt = Number(expiresAtValue);
	if (tokenAppointmentId !== appointmentId || !Number.isSafeInteger(expiresAt) || expiresAt < now) return false;
	const expected = await hmacSha256(secret, payload);
	const actual = decodeHex(signature);
	return actual !== null && constantTimeEqual(expected, actual);
}

type RazorpayOrder = {
	id: string;
	amount: number;
	currency: string;
	status?: string;
};

type RazorpayPayment = {
	id: string;
	order_id: string;
	amount: number;
	currency: string;
	status: string;
};

type ReceiptSnapshot = {
	paymentId: string;
	serviceProviderId: string;
	receiptNumber?: string;
	providerName: string;
	clientName: string;
	clientEmail: string | null;
	offeringName: string | null;
	appointmentStartAt: Date;
	amount: number;
	currency: string;
	gatewayPaymentId: string;
};

export function receiptNumberFor(paymentId: string, issuedAt: Date) {
	const date = issuedAt.toISOString().slice(0, 10).replaceAll("-", "");
	return `RCPT-${date}-${paymentId}`;
}

async function ensurePaymentReceipt(tx: any, snapshot: ReceiptSnapshot, issuedAt = new Date()) {
	await tx.insert((await import("#/db/schema")).serviceProviderPaymentReceiptTable).values({
		...snapshot,
		receiptNumber: receiptNumberFor(snapshot.paymentId, issuedAt),
		issuedAt,
	}).onConflictDoNothing();
}

function htmlEscape(value: string) {
	return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

export async function getPublicPaymentReceipt(paymentId: string, capability: string) {
	if (!paymentId.trim() || !await verifyPublicReceiptCapability(capability, paymentId.trim())) throw new Error("Receipt not found.");
	const [{ db }, schema] = await Promise.all([import("#/db"), import("#/db/schema")]);
	const receipt = await db.query.serviceProviderPaymentReceiptTable.findFirst({ where: eq(schema.serviceProviderPaymentReceiptTable.paymentId, paymentId.trim()) });
	if (!receipt) throw new Error("Receipt not found.");
	return new Response(renderPaymentReceiptHtml(receipt), {
		headers: {
			"Content-Type": "text/html; charset=utf-8",
			"Content-Disposition": `inline; filename="${receipt.receiptNumber}.html"`,
			"Cache-Control": "private, no-store",
			"X-Content-Type-Options": "nosniff",
		},
	});
}

export function renderPaymentReceiptHtml(receipt: {
	receiptNumber: string;
	providerName: string;
	clientName: string;
	clientEmail: string | null;
	offeringName: string | null;
	appointmentStartAt: Date;
	amount: number;
	currency: string;
	issuedAt: Date;
}) {
	const row = (label: string, value: string) => `<dt>${htmlEscape(label)}</dt><dd>${htmlEscape(value)}</dd>`;
	const clientEmail = receipt.clientEmail ?? "Not provided";
	const offeringName = receipt.offeringName ?? "Appointment";
	return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Payment receipt ${htmlEscape(receipt.receiptNumber)}</title><style>body{font:16px system-ui,sans-serif;max-width:40rem;margin:2rem auto;padding:0 1rem;color:#222}h1{font-size:1.5rem}dl{display:grid;grid-template-columns:minmax(8rem,max-content) 1fr;gap:.6rem 1rem}dt{font-weight:600}dd{margin:0}@media print{body{margin:0}}</style></head><body><h1>Payment receipt</h1><p>Receipt number: <strong>${htmlEscape(receipt.receiptNumber)}</strong></p><dl>${row("Provider", receipt.providerName)}${row("Client", receipt.clientName)}${row("Client email", clientEmail)}${row("Offering", offeringName)}${row("Appointment", receipt.appointmentStartAt.toISOString())}${row("Amount paid", `${receipt.currency} ${receipt.amount.toFixed(2)}`)}${row("Issued", receipt.issuedAt.toISOString())}</dl><p>This is a payment receipt for the amount shown. It is not a tax invoice.</p></body></html>`;
}

export type RazorpayOrderResult = {
	orderId: string;
	amount: number;
	currency: "INR";
};

function requiredSecret(name: "RAZORPAY_KEY_ID" | "RAZORPAY_KEY_SECRET" | "RAZORPAY_WEBHOOK_SECRET") {
	const value = process.env[name]?.trim();
	if (!value) throw new Error(`Razorpay is not configured: ${name} is missing.`);
	return value;
}

function hex(bytes: ArrayBuffer | Uint8Array) {
	return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hmacSha256(secret: string, message: string) {
	const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
	return new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message)));
}

function constantTimeEqual(left: Uint8Array, right: Uint8Array) {
	if (left.length !== right.length) return false;
	let difference = 0;
	for (let index = 0; index < left.length; index += 1) difference |= left[index]! ^ right[index]!;
	return difference === 0;
}

function decodeHex(value: string) {
	if (!/^[0-9a-f]{64}$/i.test(value)) return null;
	const bytes = new Uint8Array(value.length / 2);
	for (let index = 0; index < bytes.length; index += 1) bytes[index] = Number.parseInt(value.slice(index * 2, index * 2 + 2), 16);
	return bytes;
}

export async function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string, secret: string) {
	const expected = await hmacSha256(secret, `${orderId}|${paymentId}`);
	const actual = decodeHex(signature);
	return actual !== null && constantTimeEqual(expected, actual);
}

export async function verifyRazorpayWebhookSignature(rawBody: string, signature: string, secret: string) {
	const expected = await hmacSha256(secret, rawBody);
	const actual = decodeHex(signature);
	return actual !== null && constantTimeEqual(expected, actual);
}

export function amountToPaise(amount: number) {
	if (!Number.isFinite(amount) || amount <= 0) throw new Error("The Offering price must be a positive amount.");
	const paise = Math.round(amount * 100);
	if (paise <= 0 || paise > 2_000_000_000) throw new Error("The Offering price is outside Razorpay's supported range.");
	return paise;
}

export function buildRazorpayOrderPayload(appointmentId: string, accountId: string, amount: number) {
	const amountPaise = amountToPaise(amount);
	return {
		amount: amountPaise,
		currency: "INR" as const,
		receipt: `appointment_${appointmentId}`,
		partial_payment: false as const,
		transfers: [{ account: accountId, amount: amountPaise, currency: "INR" as const, on_hold: false }],
	};
}

async function razorpayRequest<T>(path: string, init: RequestInit, fetcher: RazorpayFetch = fetch): Promise<T> {
	const keyId = requiredSecret("RAZORPAY_KEY_ID");
	const keySecret = requiredSecret("RAZORPAY_KEY_SECRET");
	const response = await fetcher(`${RAZORPAY_API}${path}`, {
		...init,
		headers: {
			Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`,
			"Content-Type": "application/json",
			...(init.headers ?? {}),
		},
	});
	const body = await response.json().catch(() => null) as T & { error?: { description?: string } } | null;
	if (!response.ok) throw new Error(body?.error?.description ?? `Razorpay request failed (${response.status}).`);
	if (!body) throw new Error("Razorpay returned an empty response.");
	return body;
}

async function findPaymentContext(appointmentId: string) {
	const [{ db }, schema] = await Promise.all([import("#/db"), import("#/db/schema")]);
	const appointment = await db.query.serviceProviderAppointmentTable.findFirst({ where: eq(schema.serviceProviderAppointmentTable.id, appointmentId) });
	if (!appointment) throw new Error("Appointment not found.");
	const provider = await db.query.serviceProviderTable.findFirst({ where: eq(schema.serviceProviderTable.id, appointment.serviceProviderId) });
	if (!provider || provider.status !== "active") throw new Error("Provider is not available for payment.");
	const offering = appointment.offeringSnapshot?.currency === "INR"
		? appointment.offeringSnapshot
		: appointment.offeringId
			? await db.query.serviceProviderOfferingTable.findFirst({ where: and(eq(schema.serviceProviderOfferingTable.id, appointment.offeringId), eq(schema.serviceProviderOfferingTable.serviceProviderId, provider.id)) })
			: undefined;
	if (!offering || offering.currency !== "INR") throw new Error("This Appointment has no eligible INR Offering.");
	if (appointment.status === "cancelled" || appointment.status === "rejected" || appointment.status === "withdrawn" || appointment.status === "completed" || appointment.status === "no-show") throw new Error("This Appointment is not eligible for payment.");
	if (appointment.paymentStatus === "completed") throw new Error("This Appointment has already been paid.");
	if (appointment.paymentTiming !== "before_session") throw new Error("This Appointment is not configured for payment before the session.");
	const settings = provider.paymentSettings;
	if (provider.bookingPaymentMode !== "platform_collect" || provider.isPaymentCollectionEnabled !== true || settings.activeProvider !== "razorpay" || settings.settlementCurrency !== "INR") throw new Error("Online payment is not enabled for this Provider.");
	const environment = process.env.RAZORPAY_ENVIRONMENT === "live" ? "live" : "test";
	const connection = await db.query.serviceProviderRazorpayConnectionTable.findFirst({ where: and(eq(schema.serviceProviderRazorpayConnectionTable.serviceProviderId, provider.id), eq(schema.serviceProviderRazorpayConnectionTable.environment, environment), eq(schema.serviceProviderRazorpayConnectionTable.status, "active")) });
	if (!connection) throw new Error("Razorpay Route connection is not active.");
	return { appointment, provider, offering, connection };
}

async function callerMayPay(headers: Headers, appointmentUserId: string | null, appointmentId: string, capability?: string) {
	const { auth } = await import("#/lib/auth");
	const session = await auth.api.getSession({ headers });
	if (session?.user?.id) {
		if (appointmentUserId !== session.user.id) throw new Error("You cannot pay for this Appointment.");
		return;
	}
	if (!capability || !await verifyPublicPaymentCapability(capability, appointmentId)) {
		throw new Error("A valid payment capability is required for this Appointment.");
	}
}

export async function createRazorpayRouteOrder(headers: Headers, appointmentId: string, capability?: string, fetcher: RazorpayFetch = fetch): Promise<RazorpayOrderResult> {
	if (!appointmentId.trim()) throw new Error("Appointment ID is required.");
	const context = await findPaymentContext(appointmentId.trim());
	await callerMayPay(headers, context.appointment.userId, context.appointment.id, capability);
	const [{ db }, schema] = await Promise.all([import("#/db"), import("#/db/schema")]);
	const local = await db.transaction(async (tx) => {
		const existing = await tx.query.serviceProviderPaymentTable.findFirst({ where: and(eq(schema.serviceProviderPaymentTable.appointmentId, context.appointment.id), eq(schema.serviceProviderPaymentTable.status, "pending")) });
		if (existing?.providerReference) {
			const creatingAt = /^creating:(\d+):/.exec(existing.providerReference)?.[1];
			if (creatingAt && Date.now() - Number(creatingAt) < 120_000) {
				throw new Error("A payment order is already being created. Please retry shortly.");
			}
			if (!creatingAt) return { payment: existing, orderId: existing.providerReference, creationMarker: null };
			await tx.update(schema.serviceProviderPaymentTable).set({ providerReference: null }).where(eq(schema.serviceProviderPaymentTable.id, existing.id));
		}
		const [payment] = existing ? [existing] : await tx.insert(schema.serviceProviderPaymentTable).values({ serviceProviderId: context.provider.id, appointmentId: context.appointment.id, offeringId: context.offering.id, amount: context.offering.price, currency: "INR", provider: "razorpay", status: "pending" }).returning();
		if (!payment) throw new Error("Unable to create local Payment.");
		const [transfer] = await tx.select().from(schema.serviceProviderPaymentTransferTable).where(eq(schema.serviceProviderPaymentTransferTable.paymentId, payment.id)).limit(1);
		if (!transfer) await tx.insert(schema.serviceProviderPaymentTransferTable).values({ serviceProviderId: context.provider.id, paymentId: payment.id, appointmentId: context.appointment.id, amount: context.offering.price, currency: "INR", status: "pending" });
		const creationMarker = `creating:${Date.now()}:${payment.id}`;
		await tx.update(schema.serviceProviderPaymentTable).set({ providerReference: creationMarker }).where(eq(schema.serviceProviderPaymentTable.id, payment.id));
		await tx.update(schema.serviceProviderAppointmentTable).set({ paymentStatus: "pending" }).where(eq(schema.serviceProviderAppointmentTable.id, context.appointment.id));
		return { payment, orderId: null, creationMarker };
	});
	if (local.orderId) return { orderId: local.orderId, amount: amountToPaise(local.payment.amount), currency: "INR" as const };
	try {
		const order = await razorpayRequest<RazorpayOrder>("/orders", { method: "POST", body: JSON.stringify(buildRazorpayOrderPayload(context.appointment.id, context.connection.accountId, context.offering.price)) }, fetcher);
		if (!order.id || order.amount !== amountToPaise(context.offering.price) || order.currency !== "INR") throw new Error("Razorpay returned an invalid Order.");
		await db.update(schema.serviceProviderPaymentTable).set({ providerReference: order.id }).where(and(eq(schema.serviceProviderPaymentTable.id, local.payment.id), eq(schema.serviceProviderPaymentTable.providerReference, local.creationMarker!)));
		return { orderId: order.id, amount: order.amount, currency: "INR" as const };
	} catch (error) {
		if (local.creationMarker) await db.update(schema.serviceProviderPaymentTable).set({ providerReference: null }).where(and(eq(schema.serviceProviderPaymentTable.id, local.payment.id), eq(schema.serviceProviderPaymentTable.providerReference, local.creationMarker)));
		throw error;
	}
}

export async function verifyRazorpayCheckout(headers: Headers, appointmentId: string, orderId: string, paymentId: string, signature: string, capability?: string, fetcher: RazorpayFetch = fetch) {
	const secret = requiredSecret("RAZORPAY_KEY_SECRET");
	if (!await verifyRazorpaySignature(orderId, paymentId, signature, secret)) throw new Error("Invalid Razorpay payment signature.");
	const [{ db }, schema] = await Promise.all([import("#/db"), import("#/db/schema")]);
	const local = await db.query.serviceProviderPaymentTable.findFirst({ where: and(eq(schema.serviceProviderPaymentTable.appointmentId, appointmentId), eq(schema.serviceProviderPaymentTable.providerReference, orderId)) });
	if (!local) throw new Error("Payment Order is not recognised.");
	if (local.status === "captured") {
		return { ok: true as const, paymentId, receiptCapability: await createPublicReceiptCapability(local.id) };
	}
	const remote = await razorpayRequest<RazorpayPayment>(`/payments/${encodeURIComponent(paymentId)}`, { method: "GET" }, fetcher);
	if (remote.order_id !== orderId || remote.amount !== amountToPaise(local.amount) || remote.currency !== "INR" || remote.status !== "captured") throw new Error("Razorpay payment is not captured for the expected amount.");
	const context = await findPaymentContext(appointmentId);
	await callerMayPay(headers, context.appointment.userId, context.appointment.id, capability);
	await db.transaction(async (tx) => {
		await tx.update(schema.serviceProviderPaymentTable).set({ status: "captured", capturedAt: new Date() }).where(eq(schema.serviceProviderPaymentTable.id, local.id));
		await tx.update(schema.serviceProviderAppointmentTable).set({ paymentStatus: "completed" }).where(eq(schema.serviceProviderAppointmentTable.id, appointmentId));
		const [capture] = await tx.select({ id: schema.serviceProviderPaymentLedgerTable.id }).from(schema.serviceProviderPaymentLedgerTable).where(and(eq(schema.serviceProviderPaymentLedgerTable.paymentId, local.id), eq(schema.serviceProviderPaymentLedgerTable.type, "capture"))).limit(1);
		if (!capture) await tx.insert(schema.serviceProviderPaymentLedgerTable).values({ serviceProviderId: local.serviceProviderId, paymentId: local.id, type: "capture", amount: local.amount, currency: "INR", metadata: { orderId, paymentId } });
		await ensurePaymentReceipt(tx, {
			paymentId: local.id,
			serviceProviderId: context.provider.id,
			providerName: context.provider.placeName ?? context.provider.username,
			clientName: context.appointment.patientName,
			clientEmail: context.appointment.patientEmail,
			offeringName: context.offering.name,
			appointmentStartAt: context.appointment.startAt,
			amount: local.amount,
			currency: local.currency,
			gatewayPaymentId: paymentId,
		});
	});
	const receiptCapability = await createPublicReceiptCapability(local.id);
	return { ok: true as const, paymentId, receiptCapability };
}

export async function handleRazorpayWebhook(rawBody: string, signature: string, eventId: string) {
	const secret = requiredSecret("RAZORPAY_WEBHOOK_SECRET");
	if (!eventId.trim() || !await verifyRazorpayWebhookSignature(rawBody, signature, secret)) throw new Error("Invalid Razorpay webhook signature.");
	let payload: { event?: string; payload?: Record<string, { entity?: Record<string, unknown> }> };
	try { payload = JSON.parse(rawBody) as typeof payload; } catch { throw new Error("Invalid Razorpay webhook JSON."); }
	const [{ db }, schema] = await Promise.all([import("#/db"), import("#/db/schema")]);
	const payloadHash = hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(rawBody)));
	const [inserted] = await db.insert(schema.razorpayWebhookEventTable).values({ eventId: eventId.trim(), eventType: payload.event ?? null, payloadHash, signatureVerified: true }).onConflictDoNothing().returning();
	if (!inserted) return { duplicate: true as const };
	try {
		const entity = payload.payload?.payment?.entity ?? payload.payload?.order?.entity ?? payload.payload?.transfer?.entity ?? payload.payload?.refund?.entity;
		const event = payload.event;
		if (!entity) throw new Error("Webhook entity is missing.");
		const orderId = typeof entity.order_id === "string" ? entity.order_id : typeof entity.id === "string" && event === "order.paid" ? entity.id : undefined;
		const paymentId = typeof entity.id === "string" && (event === "payment.captured" || event?.startsWith("refund.")) ? entity.id : undefined;
		const payment = orderId ? await db.query.serviceProviderPaymentTable.findFirst({ where: eq(schema.serviceProviderPaymentTable.providerReference, orderId) }) : undefined;
		if (event === "payment.captured" || event === "order.paid") {
			if (!payment || (typeof entity.amount === "number" && entity.amount !== amountToPaise(payment.amount))) throw new Error("Webhook payment does not match local Payment.");
			const appointment = await db.query.serviceProviderAppointmentTable.findFirst({ where: eq(schema.serviceProviderAppointmentTable.id, payment.appointmentId) });
			const provider = appointment ? await db.query.serviceProviderTable.findFirst({ where: eq(schema.serviceProviderTable.id, payment.serviceProviderId) }) : undefined;
			const offering = appointment?.offeringSnapshot?.currency === payment.currency
				? appointment.offeringSnapshot
				: payment.offeringId ? await db.query.serviceProviderOfferingTable.findFirst({ where: eq(schema.serviceProviderOfferingTable.id, payment.offeringId) }) : undefined;
			if (!appointment || !provider || !offering) throw new Error("Captured Payment context is missing.");
			await db.transaction(async (tx) => {
				await tx.update(schema.serviceProviderPaymentTable).set({ status: "captured", capturedAt: new Date() }).where(eq(schema.serviceProviderPaymentTable.id, payment.id));
				await tx.update(schema.serviceProviderAppointmentTable).set({ paymentStatus: "completed" }).where(eq(schema.serviceProviderAppointmentTable.id, payment.appointmentId));
				const [capture] = await tx.select({ id: schema.serviceProviderPaymentLedgerTable.id }).from(schema.serviceProviderPaymentLedgerTable).where(and(eq(schema.serviceProviderPaymentLedgerTable.paymentId, payment.id), eq(schema.serviceProviderPaymentLedgerTable.type, "capture"))).limit(1);
				if (!capture) await tx.insert(schema.serviceProviderPaymentLedgerTable).values({ serviceProviderId: payment.serviceProviderId, paymentId: payment.id, type: "capture", amount: payment.amount, currency: payment.currency, metadata: { orderId: payment.providerReference, paymentId: paymentId ?? null } });
				await ensurePaymentReceipt(tx, {
					paymentId: payment.id,
					serviceProviderId: provider.id,
					providerName: provider.placeName ?? provider.username,
					clientName: appointment.patientName,
					clientEmail: appointment.patientEmail,
					offeringName: offering.name,
					appointmentStartAt: appointment.startAt,
					amount: payment.amount,
					currency: payment.currency,
					gatewayPaymentId: paymentId ?? payment.providerReference ?? payment.id,
				});
			});
		} else if (event === "transfer.processed" || event === "transfer.failed") {
			if (typeof entity.id !== "string") throw new Error("Webhook transfer ID is missing.");
			await db.update(schema.serviceProviderPaymentTransferTable).set(event === "transfer.processed" ? { status: "processed", lastAttemptAt: new Date() } : { status: "failed", lastAttemptAt: new Date(), failureReason: typeof entity.failure_reason === "string" ? entity.failure_reason : "Razorpay transfer failed." }).where(eq(schema.serviceProviderPaymentTransferTable.providerReference, entity.id));
		} else if (event === "refund.processed" || event === "refund.failed") {
			if (!paymentId) throw new Error("Webhook refund ID is missing.");
			const [ledger] = await db.select({ paymentId: schema.serviceProviderPaymentLedgerTable.paymentId }).from(schema.serviceProviderPaymentLedgerTable).where(sql`json_extract(${schema.serviceProviderPaymentLedgerTable.metadata}, '$.paymentId') = ${typeof entity.payment_id === "string" ? entity.payment_id : ""}`).limit(1);
			if (!ledger) throw new Error("Refund cannot be associated with a local Payment.");
			const localPayment = await db.query.serviceProviderPaymentTable.findFirst({ where: eq(schema.serviceProviderPaymentTable.id, ledger.paymentId) });
			if (!localPayment) throw new Error("Refund Payment is missing.");
			if (event === "refund.processed") await db.update(schema.serviceProviderPaymentTable).set({ status: "refunded" }).where(eq(schema.serviceProviderPaymentTable.id, localPayment.id));
		}
		await db.update(schema.razorpayWebhookEventTable).set({ status: ["payment.captured", "order.paid", "transfer.processed", "transfer.failed", "refund.processed", "refund.failed"].includes(event ?? "") ? "processed" : "ignored", processedAt: new Date() }).where(eq(schema.razorpayWebhookEventTable.id, inserted.id));
		return { duplicate: false as const, processed: true as const };
	} catch (error) {
		await db.update(schema.razorpayWebhookEventTable).set({ status: "failed", error: error instanceof Error ? error.message : "Webhook handling failed." }).where(eq(schema.razorpayWebhookEventTable.id, inserted.id));
		throw error;
	}
}
