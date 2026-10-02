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

/** One recorded thing that happened to an Appointment. */
export type ActivityEvent = {
	id: string;
	appointmentId: string;
	type: "requested" | "created" | "status_changed" | "rescheduled";
	patientName: string;
	toStatus: string | null;
	fromStartAt: Date | null;
	toStartAt: Date | null;
	reason: string | null;
	createdAt: Date;
};

export type ActivityEntry = {
	id: string;
	kind: "request" | "status" | "change" | "reschedule";
	title: string;
	detail: string | null;
	at: Date;
	appointmentId: string | null;
	/** For a reschedule: the time it moved from and to. */
	fromStartAt?: Date | null;
	toStartAt?: Date | null;
};

const STATUS_TITLES: Record<string, string> = {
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

function eventEntry(event: ActivityEvent): ActivityEntry | null {
	const base = { id: `${event.id}:event`, at: event.createdAt, appointmentId: event.appointmentId };
	switch (event.type) {
		case "requested":
			return { ...base, kind: "request", title: "New booking request", detail: event.patientName };
		case "created":
			return { ...base, kind: "request", title: "Appointment added", detail: event.patientName };
		case "status_changed": {
			const title = event.toStatus ? STATUS_TITLES[event.toStatus] : undefined;
			if (!title) return null;
			return { ...base, kind: "status", title, detail: [event.patientName, event.reason].filter(Boolean).join(" · ") };
		}
		case "rescheduled":
			return {
				...base,
				kind: "reschedule",
				title: "Appointment rescheduled",
				detail: event.patientName,
				fromStartAt: event.fromStartAt,
				toStartAt: event.toStartAt,
			};
	}
}

/**
 * Builds the Activity log. Recorded events are the source of truth. An
 * Appointment made before events were recorded has none, so it falls back to
 * what its row still tells: its creation and its latest status change.
 */
export function buildActivityLog(
	appointments: ActivityAppointment[],
	alerts: ActivityAlert[],
	events: ActivityEvent[] = [],
	limit = 50,
): ActivityEntry[] {
	const entries: ActivityEntry[] = [];
	const withEvents = new Set(events.map((event) => event.appointmentId));

	for (const event of events) {
		const entry = eventEntry(event);
		if (entry) entries.push(entry);
	}

	for (const appointment of appointments) {
		if (withEvents.has(appointment.id)) continue;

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
