import { NOTIFICATIONS, type Notification } from "./data";
import type { Notes } from "./storage";

/** What the reader has chosen for one notification. */
export type Choice = { included: boolean; whatsapp: boolean; email: boolean };
export type Selection = Record<string, Choice>;

/** The starting point: the first release, on both channels. */
export function defaultSelection(notifications: Notification[] = NOTIFICATIONS): Selection {
	return Object.fromEntries(
		notifications.map((notification) => [notification.id, { included: notification.release1, whatsapp: true, email: true }]),
	);
}

/** Reads a saved selection, falling back to the default for anything missing or malformed. */
export function normalizeSelection(raw: unknown, notifications: Notification[] = NOTIFICATIONS): Selection {
	const base = defaultSelection(notifications);
	if (!raw || typeof raw !== "object") return base;
	for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
		if (!(id in base) || !value || typeof value !== "object") continue;
		const choice = value as Partial<Choice>;
		base[id] = {
			included: typeof choice.included === "boolean" ? choice.included : base[id].included,
			whatsapp: typeof choice.whatsapp === "boolean" ? choice.whatsapp : base[id].whatsapp,
			email: typeof choice.email === "boolean" ? choice.email : base[id].email,
		};
	}
	return base;
}

function chosen(channel: "whatsapp" | "email", selection: Selection, notifications: Notification[]) {
	return notifications.filter((notification) => selection[notification.id]?.included && selection[notification.id]?.[channel]);
}

export function countsFor(selection: Selection, notifications: Notification[] = NOTIFICATIONS) {
	return {
		included: notifications.filter((notification) => selection[notification.id]?.included).length,
		whatsapp: chosen("whatsapp", selection, notifications).length,
		email: chosen("email", selection, notifications).length,
	};
}

/** The WhatsApp templates to submit for approval, one block each. */
export function whatsappExport(selection: Selection, notifications: Notification[] = NOTIFICATIONS): string {
	return chosen("whatsapp", selection, notifications)
		.map((n) => `[${n.id}] ${n.title} (${n.whatsapp.category})\n${n.whatsapp.body}`)
		.join("\n\n");
}

/** The email subjects and bodies, one block each. */
export function emailExport(selection: Selection, notifications: Notification[] = NOTIFICATIONS): string {
	return chosen("email", selection, notifications)
		.map((n) => `[${n.id}] ${n.title}\nSubject: ${n.email.subject}\n\n${n.email.body}`)
		.join("\n\n---\n\n");
}

/** Everything an implementer needs, as JSON: only what is included, and only the channels switched on, with any notes written about each. */
export function jsonExport(selection: Selection, notes: Notes = {}, notifications: Notification[] = NOTIFICATIONS): string {
	const items = notifications
		.filter((n) => selection[n.id]?.included && (selection[n.id].whatsapp || selection[n.id].email))
		.map((n) => ({
			id: n.id,
			audience: n.audience,
			scope: n.scope,
			title: n.title,
			trigger: n.trigger,
			readiness: n.readiness,
			implementation: n.implementation,
			variables: n.variables,
			...(notes[n.id] ? { notes: notes[n.id] } : {}),
			...(selection[n.id].whatsapp ? { whatsapp: n.whatsapp } : {}),
			...(selection[n.id].email ? { email: n.email } : {}),
		}));
	return JSON.stringify(items, null, 2);
}
