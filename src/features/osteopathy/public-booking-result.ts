export type BookedDetails = {
	offeringName: string | null;
	durationMinutes: number | null;
	location: { name: string; address: string } | null;
};

type BookedAppointment = { id: string; status: string; startAt: Date | string; endAt: Date | string };

/** A time of day such as "12:00 pm" in the provider's zone. */
export function formatBookedTime(value: Date | string, timezone: string) {
	return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: timezone }).format(new Date(value));
}

/** The one message shown on the confirmation: booked when the provider has confirmed it, otherwise received. */
export function bookingConfirmationTitle(result: { mode: string; appointment: { status: string } | null }, whatsappHandoffComplete: boolean) {
	if (result.mode === "wa_redirect") return whatsappHandoffComplete ? "Request sent on WhatsApp" : "Continue to WhatsApp";
	return result.appointment?.status === "confirmed" ? "Your appointment is booked" : "Appointment request received";
}

/** The facts a client needs on the confirmation: what, how long, when, where, and the reference. Each appears once. */
export function bookingDetailRows(appointment: BookedAppointment, details: BookedDetails | null, timezone: string): Array<[string, string]> {
	const rows: Array<[string, string] | null> = [
		details?.offeringName ? ["Offering", details.offeringName] : null,
		details?.durationMinutes ? ["Duration", `${details.durationMinutes} minutes`] : null,
		["Date", new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: timezone }).format(new Date(appointment.startAt))],
		["Time", `${formatBookedTime(appointment.startAt, timezone)} – ${formatBookedTime(appointment.endAt, timezone)}`],
		details?.location ? ["Where", details.location.address ? `${details.location.name}, ${details.location.address}` : details.location.name] : null,
		["Reference", appointment.id],
	];
	return rows.filter((row): row is [string, string] => row !== null);
}
