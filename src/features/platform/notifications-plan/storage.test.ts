import { describe, expect, it } from "vitest";
import { MAX_NOTE_LENGTH, defaultView, normalizeNotes, normalizeView, withNote } from "./storage";

describe("normalizeView", () => {
	it("keeps a valid saved view", () => {
		const view = normalizeView({ audience: "provider", onlyIncluded: true, examples: false, open: { "patient-no-show": true } });
		expect(view).toEqual({ audience: "provider", onlyIncluded: true, examples: false, open: { "patient-no-show": true } });
	});

	it("falls back to the default for anything missing or malformed", () => {
		expect(normalizeView(null)).toEqual(defaultView());
		expect(normalizeView("nonsense")).toEqual(defaultView());
		expect(normalizeView({ audience: "everyone", onlyIncluded: "yes", examples: 1 })).toEqual(defaultView());
	});

	it("drops open cards for messages that no longer exist, and cards that are not open", () => {
		const view = normalizeView({ open: { "patient-no-show": true, "gone-message": true, "patient-booking-confirmed": false } });
		expect(view.open).toEqual({ "patient-no-show": true });
	});
});

describe("notes", () => {
	it("keeps text notes for known messages and drops the rest", () => {
		const notes = normalizeNotes({
			"patient-no-show": "Ask legal about the wording.",
			"gone-message": "old note",
			"patient-booking-confirmed": 42,
			"patient-rescheduled": "   ",
		});
		expect(notes).toEqual({ "patient-no-show": "Ask legal about the wording." });
		expect(normalizeNotes(undefined)).toEqual({});
	});

	it("caps the length of a note", () => {
		const notes = normalizeNotes({ "patient-no-show": "x".repeat(MAX_NOTE_LENGTH + 500) });
		expect(notes["patient-no-show"]).toHaveLength(MAX_NOTE_LENGTH);
		expect(withNote({}, "patient-no-show", "y".repeat(MAX_NOTE_LENGTH + 1))["patient-no-show"]).toHaveLength(MAX_NOTE_LENGTH);
	});

	it("sets a note, and clears it when the text is emptied", () => {
		const set = withNote({}, "patient-no-show", "Check the wording");
		expect(set).toEqual({ "patient-no-show": "Check the wording" });
		expect(withNote(set, "patient-no-show", "  ")).toEqual({});
		expect(set).toEqual({ "patient-no-show": "Check the wording" });
	});
});
