/**
 * Content for the Kaal Gyan presentation (`/kaal-gyan/presentation`).
 *
 * Two kinds of statement live here and are kept apart on purpose:
 * - what Kaal Gyan promises, quoted or closely paraphrased from its official
 *   site (`OFFICIAL_SITE`), and
 * - what this platform does today, each checked against the code.
 * A need with no matching capability is marked `gap`, not dressed up.
 */
export const OFFICIAL_SITE = 'https://kaalgyan.artofliving.org/'

export const SESSION_MINUTES = '10–12'

export const focusAreas = ['Clarity', 'Health', 'Wealth', 'Relationships', 'Career'] as const

/** The four pillars, in the official site's own words. */
export const pillars = [
	{ title: 'Intuitive Guidance', text: 'Tapping into the intuitive space, scanners go beyond subjective information to provide clear, unbiased insights on problems you may be facing.' },
	{ title: '1:1 Sessions', text: 'Within 10–12 minutes, the scanner will connect with your past, present and future to provide personalized guidance.' },
	{ title: 'Flexible Scheduling', text: 'A digital platform connects you with scanners globally, allowing you to experience scanning in an intimate in-person session or at home.' },
	{ title: 'Universal Approach', text: 'Insights are meant to be inclusive, compassionate, and accessible to all individuals.' },
] as const

export const journey = [
	{ title: 'Discover', text: 'Land on the Kaal Gyan directory from the platform hub or a shared link.' },
	{ title: 'Choose a scanner', text: 'Search by country, state or city and open a public profile.' },
	{ title: 'Request a session', text: 'Pick an offering and a time from the scanner’s own availability.' },
	{ title: 'Have the session', text: 'A short one-to-one scan, booked in a 15-minute slot.' },
	{ title: 'Stay in touch', text: 'Message the scanner and book again when needed.' },
] as const

export type FitStatus = 'ready' | 'configurable' | 'gap'

export const FIT_STATUS_LABEL: Record<FitStatus, string> = {
	ready: 'Ready today',
	configurable: 'Works with setup',
	gap: 'Not yet',
}

export type FitRow = {
	/** What Kaal Gyan promises, as the official site words it. */
	need: string
	/** What the platform provides today. */
	support: string
	status: FitStatus
}

export const fitRows: readonly FitRow[] = [
	{
		need: 'Find a scanner anywhere · “Our digital platform connects you with scanners globally”',
		support: 'A public directory for the Service with country, state and city search, and a public profile for every scanner.',
		status: 'ready',
	},
	{
		need: 'One-to-one sessions · “1:1 Sessions”',
		support: 'Seekers send booking requests against a scanner’s offerings and weekly availability. Notice period, advance-booking window and daily limit are the scanner’s to set.',
		status: 'ready',
	},
	{
		need: 'Short sessions · “Within 10–12 minutes”',
		support: 'Offerings are bookable in 15-minute steps, so a scan fits a 15-minute slot. The onboarding form only offers 45 and 60 minutes, so scanners adjust their offering after approval.',
		status: 'configurable',
	},
	{
		need: 'In person or at home · “an intimate in-person session or at home”',
		support: 'In-person sessions work through a scanner’s practice locations. There is no built-in video or meeting link for remote sessions yet.',
		status: 'gap',
	},
	{
		need: 'Fees · “Is there a fee for scanning sessions?”',
		support: 'Each scanner chooses no payment, a transfer signal, or collection through the platform, with optional pay-after-session and coupons.',
		status: 'ready',
	},
	{
		need: 'Changing plans · “What should I do if I need to cancel or reschedule?”',
		support: 'Scanners can reschedule or cancel from their appointments and set a cancellation cutoff for seekers.',
		status: 'ready',
	},
	{
		need: 'Privacy · “Is my personal information kept confidential?”',
		support: 'A seeker’s record belongs to the scanner they book with. Bookings are made with name, phone and email; a one-time-code check exists as a setting but is not enforced yet.',
		status: 'ready',
	},
	{
		need: 'Trusted scanners · “trained practitioners”',
		support: 'New scanners apply and an admin approves or rejects each application before a profile goes live. Approved scanners share a private community room.',
		status: 'ready',
	},
	{
		need: 'A form that fits the practice',
		support: 'Admins can hide onboarding questions that do not apply and set a default in their place.',
		status: 'ready',
	},
	{
		need: 'Social proof · testimonials',
		support: 'Scanners add written and video testimonials to their public profile.',
		status: 'ready',
	},
	{
		need: 'Focus areas · Clarity, Health, Wealth, Relationships, Career',
		support: 'Scanners describe their areas of practice on their profile. Admins can define Specializations for the Service, but seekers cannot filter by them yet.',
		status: 'gap',
	},
] as const

export const bookingPolicies = ['Notice period', 'Advance-booking window', 'Daily limit'] as const
export const approvalModes = ['Auto-approve', 'Manual approval', 'Smart approval'] as const
export const paymentModes = ['No payment', 'Transfer signal', 'Collect on platform'] as const

export const adminCapabilities = [
	{ title: 'Service lifecycle', text: 'Draft, active, retired or deactivated, with a reason on the audit log for every change.' },
	{ title: 'Application review', text: 'Approve or reject each scanner application, with notes.' },
	{ title: 'Onboarding form', text: 'Hide questions that do not apply and pin a default in their place.' },
	{ title: 'Community moderation', text: 'Mute or remove a scanner, or a message, in the Service community.' },
] as const

/** Proposals, not commitments. Each closes a `gap` row above. */
export const nextSteps = [
	{ title: 'Remote sessions', text: 'Add an online mode with a meeting link to bookings, so “at home” sessions are first-class.' },
	{ title: 'Short-session onboarding', text: 'Offer 15-minute offerings in the Kaal Gyan onboarding form.' },
	{ title: 'Focus-area filters', text: 'Show the five focus areas on profiles and let seekers filter the directory by them.' },
] as const

export const liveLinks = [
	{ label: 'Directory', to: '/$service' as const },
	{ label: 'About page', to: '/$service/about' as const },
	{ label: 'Apply as a scanner', to: '/$service/onboarding' as const },
] as const
