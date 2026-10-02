// TEMP: data for the /decide decision board. Everything here comes from the
// measured field table and the settings page as they are today, in
// .plan/maps/provider-onboarding-settings-simplification/. Delete with the board.

export const QUICK = "__quick"
export const HIDDEN = "__hidden"
export const NONE = "__none"

export type SettingsItem = {
	id: string
	label: string
	blurb: string
	/** An entry that opens an empty stub or a setting that does nothing yet. */
	unfinished?: boolean
}

export const SETTINGS_ITEMS: SettingsItem[] = [
	{ id: "public-details", label: "Public profile", blurb: "Photo, bio, visibility, contact" },
	{ id: "location", label: "Locations", blurb: "Address and practice locations" },
	{ id: "credentials", label: "Credentials", blurb: "Qualifications and documents" },
	{ id: "page-content", label: "Page content", blurb: "About, Approach, FAQ" },
	{ id: "articles", label: "Articles", blurb: "Write for patients" },
	{ id: "events", label: "Events", blurb: "Workshops and sessions" },
	{ id: "testimonials", label: "Client testimonials", blurb: "Opens an empty page", unfinished: true },
	{ id: "offerings", label: "Offerings", blurb: "What clients can book" },
	{ id: "availability", label: "Availability", blurb: "Weekly hours and days off" },
	{ id: "appointment-booking", label: "Appointment booking", blurb: "Approval, links, verification" },
	{ id: "payments", label: "Payments", blurb: "How you get paid" },
	{ id: "appearance", label: "Appearance", blurb: "Light or dark" },
	{ id: "notifications", label: "Notifications", blurb: "Opens an empty page", unfinished: true },
	{ id: "phone", label: "Phone number", blurb: "Sign in with a code" },
	{ id: "analytics", label: "Analytics", blurb: "Bookings and clients" },
	{ id: "sponsorship", label: "Sponsor the platform", blurb: "One-time contribution" },
	{ id: "feedback", label: "Send feedback", blurb: "Tell us what to fix" },
	{ id: "signout", label: "Sign out", blurb: "Leave this account" },
	{ id: "community", label: "Community chat group", blurb: "Talk with providers in your Service" },
]

export type SettingsPreset = {
	id: string
	label: string
	note: string
	accordion: boolean
	hideUnfinished: boolean
	groups: string[]
	assign: Record<string, string>
}

export const SETTINGS_PRESETS: SettingsPreset[] = [
	{
		id: "today",
		label: "Today",
		note: "7 headings in one long scroll. The community chat group has no link at all.",
		accordion: false,
		hideUnfinished: false,
		groups: ["Profile", "Contents", "Practice settings", "System settings", "Insights", "Support", "Account"],
		assign: {
			"public-details": "Profile",
			location: "Profile",
			credentials: "Profile",
			"page-content": "Contents",
			articles: "Contents",
			events: "Contents",
			testimonials: "Contents",
			offerings: "Practice settings",
			availability: "Practice settings",
			"appointment-booking": "Practice settings",
			payments: "Practice settings",
			appearance: "System settings",
			notifications: "System settings",
			phone: "System settings",
			analytics: "Insights",
			sponsorship: "Support",
			feedback: "Account",
			signout: "Account",
			community: NONE,
		},
	},
	{
		id: "simple",
		label: "Simple (suggested)",
		note: "4 groups named by what a provider is doing. Unfinished entries hidden. Community chat gets quick access.",
		accordion: false,
		hideUnfinished: true,
		groups: ["My profile", "Booking", "Share & grow", "Account"],
		assign: {
			"public-details": "My profile",
			location: "My profile",
			credentials: "My profile",
			"page-content": "My profile",
			articles: "Share & grow",
			events: "Share & grow",
			testimonials: "Share & grow",
			offerings: "Booking",
			availability: "Booking",
			"appointment-booking": "Booking",
			payments: "Booking",
			appearance: "Account",
			notifications: "Account",
			phone: "Account",
			analytics: "Share & grow",
			sponsorship: "Account",
			feedback: "Account",
			signout: "Account",
			community: QUICK,
		},
	},
	{
		id: "two",
		label: "Two groups",
		note: "The fewest headings: the public page, and everything about running the practice.",
		accordion: false,
		hideUnfinished: true,
		groups: ["Profile & public page", "Practice & account"],
		assign: {
			"public-details": "Profile & public page",
			location: "Profile & public page",
			credentials: "Profile & public page",
			"page-content": "Profile & public page",
			articles: "Profile & public page",
			events: "Profile & public page",
			testimonials: "Profile & public page",
			offerings: "Practice & account",
			availability: "Practice & account",
			"appointment-booking": "Practice & account",
			payments: "Practice & account",
			appearance: "Practice & account",
			notifications: "Practice & account",
			phone: "Practice & account",
			analytics: "Practice & account",
			sponsorship: "Practice & account",
			feedback: "Practice & account",
			signout: "Practice & account",
			community: QUICK,
		},
	},
]

export const TASKS: Array<{ id: string; label: string; item: string }> = [
	{ id: "hours", label: "Set my weekly hours", item: "availability" },
	{ id: "community", label: "Open the community chat group", item: "community" },
	{ id: "phone", label: "Change my phone number", item: "phone" },
	{ id: "signout", label: "Sign out", item: "signout" },
]

// ---------------------------------------------------------------------------
// The application form: 27 rows covering all 52 fields.

export type RowState = "ask" | "later" | "drop" | "undecided" | "auto"

export type FormRow = {
	id: string
	step: string
	label: string
	/** How many of the 52 fields this row stands for. */
	count: number
	reviewer?: boolean
	publicProfile?: boolean
	directory?: boolean
	booking?: boolean
	/** The settings page that edits it after approval; null means nowhere. */
	editor: string | null
	/** Not asked and not a choice: filled from the account or a default. */
	auto?: string
	defaultState: RowState
	/** What the ticket decided, shown as a hint. */
	note?: string
}

export const TODAY_FIELD_COUNT = 52

export const STEPS = [
	"1 About you",
	"2 Practice & experience",
	"3 Location & contact",
	"4 Availability",
	"5 Services & presence",
	"6 Credentials",
]

export const FORM_ROWS: FormRow[] = [
	{ id: "photo", step: STEPS[0], label: "Profile photo", count: 1, publicProfile: true, directory: true, editor: "Public details", defaultState: "ask", note: "Required today; reviewers never see it." },
	{ id: "fullName", step: STEPS[0], label: "Full name", count: 1, reviewer: true, publicProfile: true, editor: null, defaultState: "ask", note: "Becomes the account name for a new applicant." },
	{ id: "placeName", step: STEPS[0], label: "Practice or clinic name", count: 1, publicProfile: true, directory: true, editor: "Public details", defaultState: "later" },
	{ id: "email", step: STEPS[0], label: "Email address", count: 1, reviewer: true, editor: null, auto: "Taken from the account", defaultState: "auto", note: "Must equal the sign-in email today, so retyping it is never a choice." },
	{ id: "bio", step: STEPS[0], label: "Professional introduction", count: 1, reviewer: true, publicProfile: true, directory: true, editor: "Public details", defaultState: "later" },

	{ id: "practice", step: STEPS[1], label: "Practice & experience questions", count: 7, editor: "Public details", defaultState: "later", note: "Status, stage, role, setting, model, clients you work with, areas of practice. Only the last is read anywhere (an inbox subtitle)." },

	{ id: "street", step: STEPS[2], label: "Street address", count: 1, publicProfile: true, booking: true, editor: "Locations", defaultState: "ask" },
	{ id: "csc", step: STEPS[2], label: "Country, state, city", count: 3, reviewer: true, publicProfile: true, directory: true, booking: true, editor: "Locations", defaultState: "ask", note: "The directory filters by these." },
	{ id: "postal", step: STEPS[2], label: "Postal code", count: 1, publicProfile: true, booking: true, editor: "Locations", defaultState: "later" },
	{ id: "phone", step: STEPS[2], label: "Public contact phone", count: 1, reviewer: true, publicProfile: true, booking: true, editor: "Public details", defaultState: "ask" },
	{ id: "contactEmail", step: STEPS[2], label: "Public contact email", count: 1, publicProfile: true, booking: true, editor: "Public details", auto: "Defaults to the account email", defaultState: "auto" },
	{ id: "whatsapp", step: STEPS[2], label: "WhatsApp number", count: 1, booking: true, editor: "Public details", defaultState: "later" },
	{ id: "years", step: STEPS[2], label: "Years in practice", count: 1, reviewer: true, publicProfile: true, directory: true, editor: "Public details", defaultState: "ask" },
	{ id: "clientsSeen", step: STEPS[2], label: "Approximate clients seen", count: 1, editor: "Public details", defaultState: "later", note: "Saved on the application and never copied to the provider." },

	{ id: "setup", step: STEPS[3], label: "Availability setup (simple or detailed)", count: 1, editor: null, auto: "Always the simple form", defaultState: "auto" },
	{ id: "hours", step: STEPS[3], label: "Opening hours: opens, closes, working days", count: 3, publicProfile: true, booking: true, editor: "Availability", defaultState: "ask", note: "Without hours no one can book." },
	{ id: "weekly", step: STEPS[3], label: "Detailed weekly schedule", count: 1, publicProfile: true, booking: true, editor: "Availability", defaultState: "later" },
	{ id: "tz", step: STEPS[3], label: "Time zone", count: 1, booking: true, editor: "Availability", auto: "From the browser", defaultState: "auto" },
	{ id: "buffers", step: STEPS[3], label: "Buffer before and after", count: 2, booking: true, editor: null, defaultState: "undecided", note: "Booking reads them; no settings page edits them." },
	{ id: "bookingLink", step: STEPS[3], label: "Appointment booking link", count: 1, publicProfile: true, editor: "Public details", defaultState: "later" },
	{ id: "mapsLink", step: STEPS[3], label: "Google Maps link", count: 1, publicProfile: true, editor: "Locations", defaultState: "later" },

	{ id: "services", step: STEPS[4], label: "Services list (name, description, duration, currency, price)", count: 5, publicProfile: true, booking: true, editor: "Offerings", defaultState: "later", note: "A default offering is always created, so this can leave." },
	{ id: "testimonials", step: STEPS[4], label: "Testimonials", count: 3, publicProfile: true, editor: null, defaultState: "undecided", note: "The Testimonials page is an empty stub." },
	{ id: "video", step: STEPS[4], label: "Video testimonials", count: 2, editor: null, defaultState: "undecided", note: "Required to upload, stored, and never shown anywhere." },
	{ id: "social", step: STEPS[4], label: "Social links", count: 2, publicProfile: true, editor: null, defaultState: "undecided" },

	{ id: "credCore", step: STEPS[5], label: "Credentials: name, issuer, one document", count: 3, reviewer: true, publicProfile: true, editor: "Credentials", defaultState: "ask", note: "Optional list; the document is required for each one added and reviewers can now open it." },
	{ id: "credExtra", step: STEPS[5], label: "Credential extras: description, website, dates, show-on-profile", count: 5, publicProfile: true, editor: "Credentials", defaultState: "later" },
]
