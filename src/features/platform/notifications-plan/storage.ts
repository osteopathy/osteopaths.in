import { NOTIFICATIONS, type Audience, type Notification } from "./data";

export const VIEW_STORAGE_KEY = "carepath:notifications-plan:view:v1";
export const NOTES_STORAGE_KEY = "carepath:notifications-plan:notes:v1";

/** A note is a few sentences; this stops one runaway paste from filling the browser's storage. */
export const MAX_NOTE_LENGTH = 2000;

export type View = {
	audience: Audience | "all";
	onlyIncluded: boolean;
	examples: boolean;
	/** The cards left open, by notification id. */
	open: Record<string, boolean>;
};

/** What a reader has written about each notification, by id. Empty notes are not kept. */
export type Notes = Record<string, string>;

export function defaultView(): View {
	return { audience: "all", onlyIncluded: false, examples: true, open: {} };
}

const AUDIENCE_VALUES = ["all", "patient", "provider", "admin"];

/** Reads a saved view, keeping what is valid and falling back to the default for the rest. */
export function normalizeView(raw: unknown, notifications: Notification[] = NOTIFICATIONS): View {
	const view = defaultView();
	if (!raw || typeof raw !== "object") return view;
	const saved = raw as Partial<View> & { open?: unknown };
	if (typeof saved.audience === "string" && AUDIENCE_VALUES.includes(saved.audience)) view.audience = saved.audience as View["audience"];
	if (typeof saved.onlyIncluded === "boolean") view.onlyIncluded = saved.onlyIncluded;
	if (typeof saved.examples === "boolean") view.examples = saved.examples;
	if (saved.open && typeof saved.open === "object") {
		const known = new Set(notifications.map((notification) => notification.id));
		for (const [id, isOpen] of Object.entries(saved.open as Record<string, unknown>)) {
			if (known.has(id) && isOpen === true) view.open[id] = true;
		}
	}
	return view;
}

/** Reads saved notes, dropping anything for a message that no longer exists, anything not text, and empty notes. */
export function normalizeNotes(raw: unknown, notifications: Notification[] = NOTIFICATIONS): Notes {
	if (!raw || typeof raw !== "object") return {};
	const known = new Set(notifications.map((notification) => notification.id));
	const notes: Notes = {};
	for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
		if (known.has(id) && typeof value === "string" && value.trim()) notes[id] = value.slice(0, MAX_NOTE_LENGTH);
	}
	return notes;
}

/** Sets or clears one note, keeping the map free of empty entries. */
export function withNote(notes: Notes, id: string, text: string): Notes {
	const next = { ...notes };
	if (text.trim()) next[id] = text.slice(0, MAX_NOTE_LENGTH);
	else delete next[id];
	return next;
}
