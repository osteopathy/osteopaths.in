export const MSG91_WHATSAPP_BULK_URL = "https://api.msg91.com/api/v5/whatsapp/whatsapp-outbound-message/bulk/";

const INTEGRATED_NUMBER = "15554238081";
const TEMPLATE_NAME = "appointment_confirmation";
const TEMPLATE_NAMESPACE = "e00f567e_0e83_47ec_bc12_d0517b757b6d";
const TEMPLATE_LANGUAGE = "en";
// The patient's booking response waits on this send, so keep it short: a slow
// MSG91 costs a failed (recorded) notification, not a slow booking.
const SEND_TIMEOUT_MS = 4_000;
const DEFAULT_COUNTRY_CODE = "91";

export type AppointmentWhatsappDetails = {
	/** Lower-case status phrase for the header: "Your appointment is {{1}}". */
	headerStatus: string;
	patientName: string;
	patientPhone: string;
	patientEmail: string | null;
	notes: string | null;
	serviceName: string;
	dateLabel: string;
	startTimeLabel: string;
	/** Status shown in the body: "{{8}} is current Status". */
	statusLabel: string;
	/** Path after https://osteopaths.in/ that the "Visit Appointment Details" button opens, e.g. "osteopathy/clients/<id>". */
	buttonPath: string;
};

/** MSG91 wants country-code-first digits with no "+". A bare 10-digit number is assumed to be Indian. */
export function toWhatsappRecipient(raw: string | null | undefined): string | null {
	const digits = (raw ?? "").replace(/\D/g, "");
	if (digits.length === 10) return `${DEFAULT_COUNTRY_CODE}${digits}`;
	if (digits.length >= 11 && digits.length <= 15) return digits;
	return null;
}

/**
 * WhatsApp rejects empty template parameters and any newline/tab or run of 4+
 * spaces inside one, so collapse whitespace and fall back to a placeholder.
 */
export function sanitizeTemplateValue(value: string | null | undefined, fallback: string, maxLength = 300): string {
	const collapsed = (value ?? "").replace(/\s+/g, " ").trim();
	return (collapsed || fallback).slice(0, maxLength);
}

const text = (value: string) => ({ type: "text", value });

export function buildAppointmentTemplatePayload(recipient: string, details: AppointmentWhatsappDetails) {
	return {
		integrated_number: INTEGRATED_NUMBER,
		content_type: "template",
		payload: {
			messaging_product: "whatsapp",
			type: "template",
			template: {
				name: TEMPLATE_NAME,
				language: { code: TEMPLATE_LANGUAGE, policy: "deterministic" },
				namespace: TEMPLATE_NAMESPACE,
				to_and_components: [
					{
						to: [recipient],
						components: {
							header_1: text(sanitizeTemplateValue(details.headerStatus, "received", 60)),
							body_1: text(sanitizeTemplateValue(details.patientName, "Not provided")),
							body_2: text(sanitizeTemplateValue(details.patientPhone, "Not provided")),
							body_3: text(sanitizeTemplateValue(details.patientEmail, "Not provided")),
							body_4: text(sanitizeTemplateValue(details.notes, "None")),
							body_5: text(sanitizeTemplateValue(details.serviceName, "Not specified")),
							body_6: text(sanitizeTemplateValue(details.dateLabel, "Not specified")),
							body_7: text(sanitizeTemplateValue(details.startTimeLabel, "Not specified")),
							body_8: text(sanitizeTemplateValue(details.statusLabel, "Requested")),
							button_1: { subtype: "url", type: "text", value: sanitizeTemplateValue(details.buttonPath, "osteopathy/appointments", 200) },
						},
					},
				],
			},
		},
	};
}

export class WhatsappSendError extends Error {
	constructor(
		message: string,
		readonly category: "not_configured" | "invalid_destination" | "rejected" | "network",
	) {
		super(message);
		this.name = "WhatsappSendError";
	}
}

type Msg91WhatsappResponse = { status?: string; type?: string; message?: string; errors?: unknown };

/**
 * Sends the appointment template to the practice's WhatsApp number. Throws a
 * WhatsappSendError on any failure so the caller can record it - callers must
 * never let this fail the booking itself.
 *
 * NOTE: the success/failure response shape is not verified against a live call;
 * anything that isn't an HTTP 2xx or that carries a "fail"/"error" marker is
 * treated as a rejection.
 */
export async function sendAppointmentWhatsappNotification(destination: string | null | undefined, details: AppointmentWhatsappDetails): Promise<void> {
	const authkey = process.env.MSG91_AUTH_KEY;
	if (!authkey) throw new WhatsappSendError("MSG91 server auth key is not configured", "not_configured");

	const recipient = toWhatsappRecipient(destination);
	if (!recipient) throw new WhatsappSendError("The practice's WhatsApp number is not a valid phone number", "invalid_destination");

	let response: Response;
	try {
		response = await fetch(MSG91_WHATSAPP_BULK_URL, {
			method: "POST",
			headers: { "Content-Type": "application/json", authkey },
			body: JSON.stringify(buildAppointmentTemplatePayload(recipient, details)),
			signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
		});
	} catch (error) {
		throw new WhatsappSendError(error instanceof Error ? error.message : "Could not reach MSG91", "network");
	}

	const data = (await response.json().catch(() => null)) as Msg91WhatsappResponse | null;
	const failed = !response.ok || data?.status === "fail" || data?.status === "error" || data?.type === "error";
	if (failed) {
		throw new WhatsappSendError(data?.message || `MSG91 rejected the WhatsApp message (HTTP ${response.status})`, "rejected");
	}
}
