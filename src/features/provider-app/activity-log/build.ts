export type ActivityAppointment = {
	id: string;
	patientName: string;
	source: "platform_online" | "provider_offline";
	status: "requested" | "pending" | "accepted" | "confirmed" | "rejected" | "withdrawn" | "cancelled" | "completed" | "no-show";
	statusReason: string | null;
	startAt: Date;
	createdAt: Date;
	updatedAt: Date;
};

export type ActivityAlert = { id: string; message: string; createdAt: Date };

export type ActivityEntry = {
	id: string;
	kind: "request" | "status" | "change";
	title: string;
	detail: string | null;
	at: Date;
	appointmentId: string | null;
};

const STATUS_TITLES: Partial<Record<ActivityAppointment["status"], string>> = {
	accepted: "Request accepted",
	confirmed: "Appointment confirmed",
	rejected: "Request declined",
	withdrawn: "Request withdrawn",
	cancelled: "Appointment cancelled",
	completed: "Appointment completed",
	"no-show": "Marked as no-show",
};

/** An update within this window of creation is the booking itself, not a later change. */
const SAME_MOMENT_MS = 2_000;

/**
 * Builds the Activity log from what the database already records: one entry
 * for each new booking request, one for the latest status change, and one for
 * each change that affected Appointments. There is no history table, so a
 * reschedule or a status that changed twice shows only its latest change.
 */
export function buildActivityLog(appointments: ActivityAppointment[], alerts: ActivityAlert[], limit = 50): ActivityEntry[] {
	const entries: ActivityEntry[] = [];

	for (const appointment of appointments) {
		entries.push({
			id: `${appointment.id}:request`,
			kind: "request",
			title: appointment.source === "provider_offline" ? "Appointment added" : "New booking request",
			detail: appointment.patientName,
			at: appointment.createdAt,
			appointmentId: appointment.id,
		});

		const changeTitle = STATUS_TITLES[appointment.status];
		const hasChanged = appointment.updatedAt.getTime() - appointment.createdAt.getTime() > SAME_MOMENT_MS;
		if (changeTitle && hasChanged) {
			entries.push({
				id: `${appointment.id}:status`,
				kind: "status",
				title: changeTitle,
				detail: [appointment.patientName, appointment.statusReason].filter(Boolean).join(" · "),
				at: appointment.updatedAt,
				appointmentId: appointment.id,
			});
		}
	}

	for (const alert of alerts) {
		entries.push({ id: `${alert.id}:change`, kind: "change", title: "Change affecting Appointments", detail: alert.message, at: alert.createdAt, appointmentId: null });
	}

	return entries.sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, limit);
}
