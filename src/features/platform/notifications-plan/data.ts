export type Audience = "patient" | "provider" | "admin";
export type Tier = "must" | "should" | "later";
/**
 * ready: fires from an event the app already has.
 * needs-job: needs a scheduled job that does not exist yet.
 * needs-feature: depends on a feature that is not built yet.
 * conditional: only when the provider has turned online payments on.
 */
export type Readiness = "ready" | "needs-job" | "needs-feature" | "conditional";

/**
 * Who a message is about, once a person can work in several Services.
 * service: about one Service profile, and names that Service.
 * person: one message per person, covering all their Service profiles.
 * service-admins: goes to the admins of the Service it concerns.
 * platform: not tied to a Service; goes to the platform owners or the sender.
 */
export type Scope = "service" | "person" | "service-admins" | "platform";

export const SCOPE_LABELS: Record<Scope, { label: string; hint: string }> = {
	service: { label: "One per Service", hint: "About one Service profile, so it names the Service." },
	person: { label: "One per person", hint: "One message for the person across all their Services, never one per profile." },
	"service-admins": { label: "To that Service's admins", hint: "Goes to the reviewers of the Service it concerns." },
	platform: { label: "Platform-wide", hint: "Not tied to a Service." },
};
export type WhatsAppCategory = "utility" | "marketing" | "authentication";

export type Notification = {
	id: string;
	audience: Audience;
	title: string;
	/** What happens in the app that sends it. */
	trigger: string;
	tier: Tier;
	scope: Scope;
	/** In the first release (decided with the user on 2026-10-03). */
	release1: boolean;
	readiness: Readiness;
	/** Where in the code it would fire from, or what is missing. */
	implementation: string;
	/** Names of the `{{variables}}` the messages use. */
	variables: string[];
	whatsapp: { category: WhatsAppCategory; body: string };
	email: { subject: string; body: string };
};

/** Example values, used for the live preview and shown next to each variable. */
export const VARIABLE_EXAMPLES: Record<string, string> = {
	patient_name: "Anjali Mehta",
	provider_name: "Dr. Rishi Raj Singh",
	service_names: "Osteopathy and Physiotherapy",
	offering_name: "Initial consultation",
	appointment_datetime: "Mon 12 Oct, 9:00 am",
	address: "12 MG Road, Pune",
	provider_phone: "+91 90000 00000",
	reason: "I am unavailable that day",
	rebook_link: "https://wellbeing.q1b.dev/dr-rishi-raj-singh",
	old_datetime: "Mon 12 Oct, 9:00 am",
	new_datetime: "Tue 13 Oct, 11:00 am",
	amount: "₹800",
	payment_link: "https://wellbeing.q1b.dev/pay/abc123",
	receipt_link: "https://wellbeing.q1b.dev/receipt/abc123",
	refund_amount: "₹800",
	event_title: "Spine care workshop",
	event_datetime: "Sat 17 Oct, 10:00 am",
	event_link: "https://wellbeing.q1b.dev/events/spine-care",
	otp_code: "482913",
	otp_minutes: "10",
	dashboard_link: "https://wellbeing.q1b.dev/osteopathy/appointments",
	public_page_link: "https://wellbeing.q1b.dev/dr-rishi-raj-singh",
	review_notes: "Please upload a clearer copy of your licence.",
	service_name: "Osteopathy",
	applicant_name: "Dr. Rishi Raj Singh",
	review_link: "https://wellbeing.q1b.dev/admin/services/osteopathy",
	waiting_count: "3",
	waited_hours: "3",
	affected_count: "2",
	change_summary: "The location Central clinic was edited",
	today_count: "4",
	first_appointment: "9:00 am, Anjali Mehta",
	sender_name: "Dr. Priya Nair",
	unread_count: "5",
	payout_amount: "₹4,200",
	payout_date: "Wed 14 Oct",
	completion_percent: "60",
	week_bookings: "12",
	new_clients: "5",
	status_reason: "Your account was paused after a policy review.",
	feedback_summary: "The calendar does not open on my phone.",
	feedback_category: "Bug report",
	failed_channel: "WhatsApp",
	failed_count: "4",
	recipient: "+91 90000 00000",
};

const SIGN_OFF = "\n\nCarepath";

export const NOTIFICATIONS: Notification[] = [
	// ---------------------------------------------------------------- patient
	{
		id: "patient-request-received",
		audience: "patient",
		title: "Booking request received",
		trigger: "A patient books and the provider has to approve it.",
		tier: "must",
		scope: "service",
		release1: true,
		readiness: "ready",
		implementation: "createPublicBooking (osteopathy/public-booking.server.ts) when the new status is requested.",
		variables: ["patient_name", "provider_name", "service_name", "offering_name", "appointment_datetime"],
		whatsapp: {
			category: "utility",
			body: "Hi {{patient_name}}, we have sent your request for {{offering_name}} with {{provider_name}} ({{service_name}}) on {{appointment_datetime}}. You will hear back soon.",
		},
		email: {
			subject: "We have sent your request to {{provider_name}}",
			body: "Hi {{patient_name}},\n\nYour request for {{offering_name}} with {{provider_name}} ({{service_name}}) on {{appointment_datetime}} has been sent. {{provider_name}} will confirm it shortly and we will message you as soon as they do." + SIGN_OFF,
		},
	},
	{
		id: "patient-booking-confirmed",
		audience: "patient",
		title: "Booking confirmed",
		trigger: "A booking is auto-approved, or the provider confirms a request.",
		tier: "must",
		scope: "service",
		release1: true,
		readiness: "ready",
		implementation: "createPublicBooking when auto-approved; transitionAppointment (provider-app/appointments/server.ts) to confirmed.",
		variables: ["patient_name", "provider_name", "service_name", "offering_name", "appointment_datetime", "address", "provider_phone"],
		whatsapp: {
			category: "utility",
			body: "Hi {{patient_name}}, your {{offering_name}} with {{provider_name}} ({{service_name}}) is confirmed for {{appointment_datetime}}.\nAddress: {{address}}\nQuestions? Call {{provider_phone}}.",
		},
		email: {
			subject: "Confirmed: {{offering_name}} with {{provider_name}} on {{appointment_datetime}}",
			body: "Hi {{patient_name}},\n\nYour appointment is confirmed.\n\nWhat: {{offering_name}}\nWith: {{provider_name}} ({{service_name}})\nWhen: {{appointment_datetime}}\nWhere: {{address}}\n\nIf you need to change anything, call {{provider_phone}}." + SIGN_OFF,
		},
	},
	{
		id: "patient-request-declined",
		audience: "patient",
		title: "Request declined",
		trigger: "The provider rejects a booking request.",
		tier: "must",
		scope: "service",
		release1: true,
		readiness: "ready",
		implementation: "transitionAppointment to rejected.",
		variables: ["patient_name", "provider_name", "service_name", "appointment_datetime", "reason", "rebook_link"],
		whatsapp: {
			category: "utility",
			body: "Hi {{patient_name}}, {{provider_name}} ({{service_name}}) could not take your request for {{appointment_datetime}}. Reason: {{reason}}.\nBook another time: {{rebook_link}}",
		},
		email: {
			subject: "{{provider_name}} could not take your request",
			body: "Hi {{patient_name}},\n\nUnfortunately {{provider_name}} ({{service_name}}) could not take your request for {{appointment_datetime}}.\n\nReason: {{reason}}\n\nYou can choose another time here: {{rebook_link}}" + SIGN_OFF,
		},
	},
	{
		id: "patient-cancelled-by-provider",
		audience: "patient",
		title: "Appointment cancelled by the provider",
		trigger: "The provider cancels a booked appointment.",
		tier: "must",
		scope: "service",
		release1: true,
		readiness: "ready",
		implementation: "transitionAppointment to cancelled.",
		variables: ["patient_name", "provider_name", "service_name", "appointment_datetime", "reason", "rebook_link"],
		whatsapp: {
			category: "utility",
			body: "Hi {{patient_name}}, your appointment with {{provider_name}} ({{service_name}}) on {{appointment_datetime}} has been cancelled. Reason: {{reason}}.\nRebook: {{rebook_link}}",
		},
		email: {
			subject: "Your appointment on {{appointment_datetime}} was cancelled",
			body: "Hi {{patient_name}},\n\n{{provider_name}} ({{service_name}}) has cancelled your appointment on {{appointment_datetime}}.\n\nReason: {{reason}}\n\nWe are sorry for the trouble. You can book another time here: {{rebook_link}}" + SIGN_OFF,
		},
	},
	{
		id: "patient-rescheduled",
		audience: "patient",
		title: "Appointment rescheduled",
		trigger: "The provider moves an appointment to a new time.",
		tier: "must",
		scope: "service",
		release1: true,
		readiness: "ready",
		implementation: "rescheduleAppointment (provider-app/appointments/server.ts). The rescheduled event already records the old and new time.",
		variables: ["patient_name", "provider_name", "service_name", "old_datetime", "new_datetime", "address"],
		whatsapp: {
			category: "utility",
			body: "Hi {{patient_name}}, {{provider_name}} ({{service_name}}) has moved your appointment from {{old_datetime}} to {{new_datetime}}.\nAddress: {{address}}",
		},
		email: {
			subject: "Your appointment moved to {{new_datetime}}",
			body: "Hi {{patient_name}},\n\n{{provider_name}} ({{service_name}}) has moved your appointment.\n\nWas: {{old_datetime}}\nNow: {{new_datetime}}\nWhere: {{address}}\n\nIf the new time does not work, please contact them." + SIGN_OFF,
		},
	},
	{
		id: "patient-reminder-24h",
		audience: "patient",
		title: "Reminder, 24 hours before",
		trigger: "24 hours before a confirmed appointment.",
		tier: "must",
		scope: "service",
		release1: true,
		readiness: "needs-job",
		implementation: "Needs a scheduled job (Cloudflare cron trigger) that finds confirmed appointments starting in about 24 hours and has not messaged them yet.",
		variables: ["patient_name", "provider_name", "service_name", "appointment_datetime", "address"],
		whatsapp: {
			category: "utility",
			body: "Reminder: {{patient_name}}, you have an appointment with {{provider_name}} ({{service_name}}) tomorrow, {{appointment_datetime}}.\nAddress: {{address}}",
		},
		email: {
			subject: "Reminder: appointment with {{provider_name}} tomorrow",
			body: "Hi {{patient_name}},\n\nA reminder that you have an appointment with {{provider_name}} ({{service_name}}) on {{appointment_datetime}}.\n\nWhere: {{address}}" + SIGN_OFF,
		},
	},
	{
		id: "patient-booked-for-you",
		audience: "patient",
		title: "Provider booked it for you",
		trigger: "A provider adds an appointment on a client's behalf.",
		tier: "must",
		scope: "service",
		release1: true,
		readiness: "ready",
		implementation: "createAppointment (provider-app/appointments/server.ts), the provider-created path.",
		variables: ["patient_name", "provider_name", "service_name", "offering_name", "appointment_datetime", "address", "provider_phone"],
		whatsapp: {
			category: "utility",
			body: "Hi {{patient_name}}, {{provider_name}} ({{service_name}}) has booked {{offering_name}} for you on {{appointment_datetime}}.\nAddress: {{address}}\nQuestions? Call {{provider_phone}}.",
		},
		email: {
			subject: "{{provider_name}} booked an appointment for you",
			body: "Hi {{patient_name}},\n\n{{provider_name}} ({{service_name}}) has booked an appointment for you.\n\nWhat: {{offering_name}}\nWhen: {{appointment_datetime}}\nWhere: {{address}}\n\nIf this is a surprise, call {{provider_phone}}." + SIGN_OFF,
		},
	},
	{
		id: "patient-no-show",
		audience: "patient",
		title: "Marked as a no-show",
		trigger: "The provider marks the appointment as a no-show.",
		tier: "should",
		scope: "service",
		release1: false,
		readiness: "ready",
		implementation: "transitionAppointment to no-show.",
		variables: ["patient_name", "provider_name", "appointment_datetime", "rebook_link"],
		whatsapp: {
			category: "utility",
			body: "Hi {{patient_name}}, we missed you at your appointment with {{provider_name}} on {{appointment_datetime}}. You can book again here: {{rebook_link}}",
		},
		email: {
			subject: "We missed you on {{appointment_datetime}}",
			body: "Hi {{patient_name}},\n\n{{provider_name}} marked your appointment on {{appointment_datetime}} as missed. If that is a mistake, please contact them. To book another time: {{rebook_link}}" + SIGN_OFF,
		},
	},
	{
		id: "patient-payment-link",
		audience: "patient",
		title: "Payment link",
		trigger: "A booking needs payment before the session.",
		tier: "should",
		scope: "service",
		release1: false,
		readiness: "conditional",
		implementation: "Payment capability creation in createPublicBooking when payment timing is before_session.",
		variables: ["patient_name", "provider_name", "amount", "appointment_datetime", "payment_link"],
		whatsapp: {
			category: "utility",
			body: "Hi {{patient_name}}, please pay {{amount}} to confirm your appointment with {{provider_name}} on {{appointment_datetime}}: {{payment_link}}",
		},
		email: {
			subject: "Pay {{amount}} to confirm your appointment",
			body: "Hi {{patient_name}},\n\nTo confirm your appointment with {{provider_name}} on {{appointment_datetime}}, please pay {{amount}}:\n\n{{payment_link}}" + SIGN_OFF,
		},
	},
	{
		id: "patient-payment-received",
		audience: "patient",
		title: "Payment received",
		trigger: "A payment is captured.",
		tier: "should",
		scope: "service",
		release1: false,
		readiness: "conditional",
		implementation: "Razorpay capture handling (payments/razorpay-route.server.ts).",
		variables: ["patient_name", "amount", "provider_name", "receipt_link"],
		whatsapp: {
			category: "utility",
			body: "Hi {{patient_name}}, we received your payment of {{amount}} for {{provider_name}}. Receipt: {{receipt_link}}",
		},
		email: {
			subject: "Payment received: {{amount}}",
			body: "Hi {{patient_name}},\n\nThank you. We received {{amount}} for your appointment with {{provider_name}}.\n\nReceipt: {{receipt_link}}" + SIGN_OFF,
		},
	},
	{
		id: "patient-payment-failed",
		audience: "patient",
		title: "Payment failed",
		trigger: "A payment attempt fails or the payment link expires.",
		tier: "later",
		scope: "service",
		release1: false,
		readiness: "conditional",
		implementation: "Razorpay failure handling.",
		variables: ["patient_name", "amount", "payment_link"],
		whatsapp: {
			category: "utility",
			body: "Hi {{patient_name}}, your payment of {{amount}} did not go through. You can try again here: {{payment_link}}",
		},
		email: {
			subject: "Your payment did not go through",
			body: "Hi {{patient_name}},\n\nYour payment of {{amount}} did not complete. You can try again here: {{payment_link}}" + SIGN_OFF,
		},
	},
	{
		id: "patient-refund-issued",
		audience: "patient",
		title: "Refund issued",
		trigger: "A cancelled or no-show appointment that had a payment is refunded.",
		tier: "should",
		scope: "service",
		release1: false,
		readiness: "conditional",
		implementation: "processRefundForTransition (provider-app/appointments/server.ts).",
		variables: ["patient_name", "refund_amount", "provider_name"],
		whatsapp: {
			category: "utility",
			body: "Hi {{patient_name}}, we have refunded {{refund_amount}} for your appointment with {{provider_name}}. It can take a few days to reach your account.",
		},
		email: {
			subject: "Refund of {{refund_amount}} issued",
			body: "Hi {{patient_name}},\n\nWe have refunded {{refund_amount}} for your appointment with {{provider_name}}. It can take a few working days to reach your account." + SIGN_OFF,
		},
	},
	{
		id: "patient-reminder-2h",
		audience: "patient",
		title: "Reminder, 2 hours before",
		trigger: "2 hours before a confirmed appointment.",
		tier: "later",
		scope: "service",
		release1: false,
		readiness: "needs-job",
		implementation: "The same scheduled job as the 24-hour reminder, with a second window.",
		variables: ["patient_name", "provider_name", "appointment_datetime", "address"],
		whatsapp: {
			category: "utility",
			body: "Hi {{patient_name}}, your appointment with {{provider_name}} is today at {{appointment_datetime}}.\nAddress: {{address}}",
		},
		email: {
			subject: "Today: appointment with {{provider_name}}",
			body: "Hi {{patient_name}},\n\nYour appointment with {{provider_name}} is today, {{appointment_datetime}}.\n\nWhere: {{address}}" + SIGN_OFF,
		},
	},
	{
		id: "patient-feedback-request",
		audience: "patient",
		title: "Thanks and feedback request",
		trigger: "An appointment is marked completed.",
		tier: "later",
		scope: "service",
		release1: false,
		readiness: "needs-feature",
		implementation: "transitionAppointment to completed. Needs a place to collect feedback first. WhatsApp is likely to class this as marketing.",
		variables: ["patient_name", "provider_name", "public_page_link"],
		whatsapp: {
			category: "marketing",
			body: "Thank you for visiting {{provider_name}}, {{patient_name}}. We would love to hear how it went: {{public_page_link}}",
		},
		email: {
			subject: "How was your visit with {{provider_name}}?",
			body: "Hi {{patient_name}},\n\nThank you for visiting {{provider_name}}. If you have a minute, tell us how it went: {{public_page_link}}" + SIGN_OFF,
		},
	},
	{
		id: "patient-event-confirmed",
		audience: "patient",
		title: "Event registration confirmed",
		trigger: "A patient registers for a provider's event.",
		tier: "must",
		scope: "service",
		release1: true,
		readiness: "needs-feature",
		implementation: "No public event registration exists yet: the table is there but nothing creates a registration. Build that first.",
		variables: ["patient_name", "event_title", "event_datetime", "provider_name", "event_link"],
		whatsapp: {
			category: "utility",
			body: "Hi {{patient_name}}, you are registered for {{event_title}} with {{provider_name}} on {{event_datetime}}. Details: {{event_link}}",
		},
		email: {
			subject: "You are registered: {{event_title}}",
			body: "Hi {{patient_name}},\n\nYou are registered for {{event_title}} with {{provider_name}}.\n\nWhen: {{event_datetime}}\nDetails: {{event_link}}" + SIGN_OFF,
		},
	},
	{
		id: "patient-event-reminder",
		audience: "patient",
		title: "Event reminder",
		trigger: "A day before a registered event.",
		tier: "must",
		scope: "service",
		release1: true,
		readiness: "needs-job",
		implementation: "Needs event registration, then the scheduled job.",
		variables: ["patient_name", "event_title", "event_datetime", "event_link"],
		whatsapp: {
			category: "utility",
			body: "Reminder: {{patient_name}}, {{event_title}} is on {{event_datetime}}. Details: {{event_link}}",
		},
		email: {
			subject: "Reminder: {{event_title}} is tomorrow",
			body: "Hi {{patient_name}},\n\nA reminder that {{event_title}} is on {{event_datetime}}.\n\nDetails: {{event_link}}" + SIGN_OFF,
		},
	},
	{
		id: "patient-event-changed",
		audience: "patient",
		title: "Event cancelled or rescheduled",
		trigger: "A provider cancels or moves an event people registered for.",
		tier: "later",
		scope: "service",
		release1: false,
		readiness: "needs-feature",
		implementation: "Needs event registration.",
		variables: ["patient_name", "event_title", "event_datetime", "reason"],
		whatsapp: {
			category: "utility",
			body: "Hi {{patient_name}}, {{event_title}} has changed. New time: {{event_datetime}}. Note: {{reason}}",
		},
		email: {
			subject: "Update: {{event_title}} has changed",
			body: "Hi {{patient_name}},\n\n{{event_title}} has changed.\n\nNew time: {{event_datetime}}\nNote: {{reason}}" + SIGN_OFF,
		},
	},
	{
		id: "patient-otp",
		audience: "patient",
		title: "Booking verification code",
		trigger: "A patient has to verify their phone before the booking is submitted.",
		tier: "later",
		scope: "platform",
		release1: false,
		readiness: "ready",
		implementation: "Today the code goes by SMS through the MSG91 widget. This moves it to WhatsApp; WhatsApp requires an authentication template.",
		variables: ["otp_code", "otp_minutes"],
		whatsapp: {
			category: "authentication",
			body: "{{otp_code}} is your Carepath verification code. It expires in {{otp_minutes}} minutes. Do not share it.",
		},
		email: {
			subject: "Your verification code is {{otp_code}}",
			body: "Your Carepath verification code is {{otp_code}}. It expires in {{otp_minutes}} minutes. Do not share it with anyone." + SIGN_OFF,
		},
	},

	// --------------------------------------------------------------- provider
	{
		id: "provider-application-approved",
		audience: "provider",
		title: "Application approved",
		trigger: "An admin approves the provider's application.",
		tier: "must",
		scope: "service",
		release1: true,
		readiness: "ready",
		implementation: "Admin approval (admin/services/applications.server.ts), where the provider profile is created.",
		variables: ["provider_name", "service_name", "dashboard_link", "public_page_link"],
		whatsapp: {
			category: "utility",
			body: "Congratulations {{provider_name}}, your {{service_name}} application is approved and your profile is live.\nDashboard: {{dashboard_link}}\nYour page: {{public_page_link}}",
		},
		email: {
			subject: "You are approved on Carepath",
			body: "Hi {{provider_name}},\n\nGood news: your {{service_name}} application is approved and your profile is live.\n\nYour dashboard: {{dashboard_link}}\nYour public page: {{public_page_link}}" + SIGN_OFF,
		},
	},
	{
		id: "provider-application-rejected",
		audience: "provider",
		title: "Application not approved",
		trigger: "An admin rejects the application.",
		tier: "must",
		scope: "service",
		release1: true,
		readiness: "ready",
		implementation: "Admin rejection, using the reviewer's notes.",
		variables: ["provider_name", "service_name", "review_notes"],
		whatsapp: {
			category: "utility",
			body: "Hi {{provider_name}}, we could not approve your {{service_name}} application yet.\nNotes from the reviewer: {{review_notes}}\nYou can update it and apply again.",
		},
		email: {
			subject: "About your {{service_name}} application",
			body: "Hi {{provider_name}},\n\nWe could not approve your {{service_name}} application yet.\n\nReviewer notes: {{review_notes}}\n\nYou can update your details and apply again." + SIGN_OFF,
		},
	},
	{
		id: "provider-booking-request",
		audience: "provider",
		title: "New booking request",
		trigger: "A booking needs the provider's approval.",
		tier: "must",
		scope: "service",
		release1: true,
		readiness: "ready",
		implementation: "createPublicBooking when the new status is requested.",
		variables: ["provider_name", "service_name", "patient_name", "offering_name", "appointment_datetime", "dashboard_link"],
		whatsapp: {
			category: "utility",
			body: "Hi {{provider_name}}, {{patient_name}} requested {{offering_name}} in {{service_name}} on {{appointment_datetime}}. Confirm or decline: {{dashboard_link}}",
		},
		email: {
			subject: "New booking request from {{patient_name}}",
			body: "Hi {{provider_name}},\n\n{{patient_name}} requested {{offering_name}} in {{service_name}} on {{appointment_datetime}}.\n\nConfirm or decline: {{dashboard_link}}" + SIGN_OFF,
		},
	},
	{
		id: "provider-booking-received",
		audience: "provider",
		title: "New booking received",
		trigger: "An auto-approved booking arrives.",
		tier: "must",
		scope: "service",
		release1: true,
		readiness: "ready",
		implementation: "createPublicBooking when auto-approved.",
		variables: ["provider_name", "service_name", "patient_name", "offering_name", "appointment_datetime", "dashboard_link"],
		whatsapp: {
			category: "utility",
			body: "Hi {{provider_name}}, new {{service_name}} booking: {{patient_name}}, {{offering_name}}, {{appointment_datetime}}. See it: {{dashboard_link}}",
		},
		email: {
			subject: "New booking: {{patient_name}} on {{appointment_datetime}}",
			body: "Hi {{provider_name}},\n\nYou have a new booking.\n\nPatient: {{patient_name}}\nWhat: {{offering_name}} ({{service_name}})\nWhen: {{appointment_datetime}}\n\nSee it: {{dashboard_link}}" + SIGN_OFF,
		},
	},
	{
		id: "provider-requests-waiting",
		audience: "provider",
		title: "Requests still waiting",
		trigger: "A request has been unanswered for a set time, for example 3 hours. Counted across all the provider's Services, as one message.",
		tier: "must",
		scope: "person",
		release1: true,
		readiness: "needs-job",
		implementation: "Needs the scheduled job: find requested appointments older than the wait and not yet nudged.",
		variables: ["provider_name", "waiting_count", "service_names", "waited_hours", "dashboard_link"],
		whatsapp: {
			category: "utility",
			body: "Hi {{provider_name}}, {{waiting_count}} booking request(s) in {{service_names}} have been waiting over {{waited_hours}} hours. Please reply: {{dashboard_link}}",
		},
		email: {
			subject: "{{waiting_count}} booking request(s) are waiting",
			body: "Hi {{provider_name}},\n\n{{waiting_count}} booking request(s) in {{service_names}} have been waiting for more than {{waited_hours}} hours. Patients are waiting for an answer.\n\nReply here: {{dashboard_link}}" + SIGN_OFF,
		},
	},
	{
		id: "provider-application-received",
		audience: "provider",
		title: "Application received",
		trigger: "The provider submits their application.",
		tier: "should",
		scope: "service",
		release1: false,
		readiness: "ready",
		implementation: "Application submission (osteopathy/onboarding.server.ts).",
		variables: ["provider_name", "service_name"],
		whatsapp: {
			category: "utility",
			body: "Hi {{provider_name}}, we received your {{service_name}} application. We will review it and message you soon.",
		},
		email: {
			subject: "We received your application",
			body: "Hi {{provider_name}},\n\nWe received your {{service_name}} application and our team will review it shortly. We will message you as soon as there is news." + SIGN_OFF,
		},
	},
	{
		id: "provider-schedule-impact",
		audience: "provider",
		title: "Your changes affect appointments",
		trigger: "A location or Offering edit clashes with booked appointments.",
		tier: "should",
		scope: "service",
		release1: false,
		readiness: "ready",
		implementation: "Where the impact alerts are created (provider-app/offerings and locations servers).",
		variables: ["provider_name", "service_name", "change_summary", "affected_count", "dashboard_link"],
		whatsapp: {
			category: "utility",
			body: "Hi {{provider_name}}, in {{service_name}}: {{change_summary}}. {{affected_count}} appointment(s) are affected. Review them: {{dashboard_link}}",
		},
		email: {
			subject: "{{affected_count}} appointment(s) affected by your change",
			body: "Hi {{provider_name}},\n\nIn {{service_name}}: {{change_summary}}. This affects {{affected_count}} appointment(s).\n\nReview them: {{dashboard_link}}" + SIGN_OFF,
		},
	},
	{
		id: "provider-agenda-today",
		audience: "provider",
		title: "Today's agenda",
		trigger: "Each morning, if the provider has appointments that day. One message listing every Service they work in, sent at a set time in their own time zone.",
		tier: "should",
		scope: "person",
		release1: false,
		readiness: "needs-job",
		implementation: "The scheduled job, run per provider at a set local time in the provider's time zone.",
		variables: ["provider_name", "today_count", "service_names", "first_appointment", "dashboard_link"],
		whatsapp: {
			category: "utility",
			body: "Good morning {{provider_name}}. You have {{today_count}} appointment(s) today in {{service_names}}. First: {{first_appointment}}. Full list: {{dashboard_link}}",
		},
		email: {
			subject: "Today: {{today_count}} appointment(s)",
			body: "Good morning {{provider_name}},\n\nYou have {{today_count}} appointment(s) today in {{service_names}}. The first is {{first_appointment}}.\n\nFull list: {{dashboard_link}}" + SIGN_OFF,
		},
	},
	{
		id: "provider-reminder-1h",
		audience: "provider",
		title: "Reminder, 1 hour before",
		trigger: "An hour before an appointment.",
		tier: "later",
		scope: "service",
		release1: false,
		readiness: "needs-job",
		implementation: "The scheduled job.",
		variables: ["provider_name", "patient_name", "offering_name", "appointment_datetime"],
		whatsapp: {
			category: "utility",
			body: "Reminder, {{provider_name}}: {{patient_name}}, {{offering_name}} at {{appointment_datetime}}.",
		},
		email: {
			subject: "In an hour: {{patient_name}}",
			body: "Reminder, {{provider_name}}: you have {{offering_name}} with {{patient_name}} at {{appointment_datetime}}." + SIGN_OFF,
		},
	},
	{
		id: "provider-payment-event",
		audience: "provider",
		title: "Payment received, failed or refunded",
		trigger: "A payment on one of the provider's appointments changes.",
		tier: "later",
		scope: "service",
		release1: false,
		readiness: "conditional",
		implementation: "Razorpay handlers (payments/razorpay-route.server.ts).",
		variables: ["provider_name", "patient_name", "amount", "dashboard_link"],
		whatsapp: {
			category: "utility",
			body: "Hi {{provider_name}}, a payment of {{amount}} from {{patient_name}} was updated. See it: {{dashboard_link}}",
		},
		email: {
			subject: "Payment update: {{amount}} from {{patient_name}}",
			body: "Hi {{provider_name}},\n\nA payment of {{amount}} from {{patient_name}} was updated.\n\nSee it: {{dashboard_link}}" + SIGN_OFF,
		},
	},
	{
		id: "provider-account-changes",
		audience: "provider",
		title: "Account changes",
		trigger: "Phone number or email is changed or verified.",
		tier: "later",
		scope: "person",
		release1: false,
		readiness: "needs-feature",
		implementation: "Needs the account change flows from the sign-up plan. The email to the old address on an email change is part of that plan.",
		variables: ["provider_name"],
		whatsapp: {
			category: "utility",
			body: "Hi {{provider_name}}, your Carepath contact details were changed. If this was not you, contact us right away.",
		},
		email: {
			subject: "Your Carepath contact details changed",
			body: "Hi {{provider_name}},\n\nYour contact details on Carepath were changed. If this was not you, please contact us right away." + SIGN_OFF,
		},
	},
	{
		id: "provider-event-registration",
		audience: "provider",
		title: "New event registration",
		trigger: "Someone registers for one of the provider's events.",
		tier: "must",
		scope: "service",
		release1: true,
		readiness: "needs-feature",
		implementation: "Needs event registration to exist first.",
		variables: ["provider_name", "patient_name", "event_title", "dashboard_link"],
		whatsapp: {
			category: "utility",
			body: "Hi {{provider_name}}, {{patient_name}} registered for {{event_title}}. See who is coming: {{dashboard_link}}",
		},
		email: {
			subject: "New registration for {{event_title}}",
			body: "Hi {{provider_name}},\n\n{{patient_name}} registered for {{event_title}}.\n\nSee who is coming: {{dashboard_link}}" + SIGN_OFF,
		},
	},
	{
		id: "provider-event-full",
		audience: "provider",
		title: "Event is full",
		trigger: "An event reaches its maximum capacity.",
		tier: "later",
		scope: "service",
		release1: false,
		readiness: "needs-feature",
		implementation: "Needs event registration.",
		variables: ["provider_name", "event_title"],
		whatsapp: { category: "utility", body: "Hi {{provider_name}}, {{event_title}} is now full." },
		email: {
			subject: "{{event_title}} is full",
			body: "Hi {{provider_name}},\n\n{{event_title}} has reached its maximum number of people." + SIGN_OFF,
		},
	},
	{
		id: "provider-inbox-digest",
		audience: "provider",
		title: "New messages from fellow providers",
		trigger: "Unread Inbox messages, sent as a digest rather than one by one.",
		tier: "later",
		scope: "person",
		release1: false,
		readiness: "needs-job",
		implementation: "A digest job over unread inbox messages.",
		variables: ["provider_name", "unread_count", "service_names", "sender_name", "dashboard_link"],
		whatsapp: {
			category: "utility",
			body: "Hi {{provider_name}}, you have {{unread_count}} unread message(s) in {{service_names}}, the latest from {{sender_name}}. Read them: {{dashboard_link}}",
		},
		email: {
			subject: "{{unread_count}} unread message(s)",
			body: "Hi {{provider_name}},\n\nYou have {{unread_count}} unread message(s) in your Inbox ({{service_names}}), the latest from {{sender_name}}.\n\nRead them: {{dashboard_link}}" + SIGN_OFF,
		},
	},
	{
		id: "provider-payout",
		audience: "provider",
		title: "Payout processed",
		trigger: "A payout to the provider's bank account settles.",
		tier: "later",
		scope: "service",
		release1: false,
		readiness: "conditional",
		implementation: "Razorpay Route settlement events.",
		variables: ["provider_name", "payout_amount", "payout_date"],
		whatsapp: {
			category: "utility",
			body: "Hi {{provider_name}}, a payout of {{payout_amount}} was processed on {{payout_date}}.",
		},
		email: {
			subject: "Payout of {{payout_amount}} processed",
			body: "Hi {{provider_name}},\n\nA payout of {{payout_amount}} was processed on {{payout_date}}." + SIGN_OFF,
		},
	},
	{
		id: "provider-payment-account",
		audience: "provider",
		title: "Payment account needs attention",
		trigger: "The provider's Razorpay connection or verification has a problem.",
		tier: "later",
		scope: "service",
		release1: false,
		readiness: "conditional",
		implementation: "Razorpay connection status changes (payments/razorpay-connection.server.ts).",
		variables: ["provider_name", "dashboard_link"],
		whatsapp: {
			category: "utility",
			body: "Hi {{provider_name}}, your payment account needs attention before you can take payments. Check it: {{dashboard_link}}",
		},
		email: {
			subject: "Your payment account needs attention",
			body: "Hi {{provider_name}},\n\nYour payment account needs attention before you can keep taking online payments.\n\nCheck it: {{dashboard_link}}" + SIGN_OFF,
		},
	},
	{
		id: "provider-account-status",
		audience: "provider",
		title: "Account suspended or reinstated",
		trigger: "An admin changes the provider's status.",
		tier: "later",
		scope: "service",
		release1: false,
		readiness: "ready",
		implementation: "Admin lifecycle actions (admin/services/lifecycle.ts).",
		variables: ["provider_name", "status_reason"],
		whatsapp: { category: "utility", body: "Hi {{provider_name}}, your Carepath account status changed. {{status_reason}}" },
		email: {
			subject: "Your Carepath account status changed",
			body: "Hi {{provider_name}},\n\n{{status_reason}}\n\nIf you have questions, reply to this email." + SIGN_OFF,
		},
	},
	{
		id: "provider-profile-nudge",
		audience: "provider",
		title: "Profile nudges",
		trigger: "The profile is partly complete, or no hours are set for next week.",
		tier: "later",
		scope: "service",
		release1: false,
		readiness: "needs-feature",
		implementation: "Needs the profile completion bar from the sign-up plan, and the scheduled job.",
		variables: ["provider_name", "completion_percent", "dashboard_link"],
		whatsapp: {
			category: "marketing",
			body: "Hi {{provider_name}}, your profile is {{completion_percent}}% complete. Finish it to go live: {{dashboard_link}}",
		},
		email: {
			subject: "Your profile is {{completion_percent}}% complete",
			body: "Hi {{provider_name}},\n\nYour profile is {{completion_percent}}% complete. Finish it so patients can find and book you: {{dashboard_link}}" + SIGN_OFF,
		},
	},
	{
		id: "provider-weekly-summary",
		audience: "provider",
		title: "Weekly summary",
		trigger: "Once a week.",
		tier: "later",
		scope: "person",
		release1: false,
		readiness: "needs-job",
		implementation: "The scheduled job, using the analytics queries.",
		variables: ["provider_name", "service_names", "week_bookings", "new_clients", "dashboard_link"],
		whatsapp: {
			category: "marketing",
			body: "Hi {{provider_name}}, last week in {{service_names}} you had {{week_bookings}} bookings and {{new_clients}} new clients. Details: {{dashboard_link}}",
		},
		email: {
			subject: "Your week: {{week_bookings}} bookings, {{new_clients}} new clients",
			body: "Hi {{provider_name}},\n\nLast week in {{service_names}}: {{week_bookings}} bookings and {{new_clients}} new clients.\n\nDetails: {{dashboard_link}}" + SIGN_OFF,
		},
	},
	{
		id: "provider-login-code",
		audience: "provider",
		title: "Login or verification code",
		trigger: "A provider signs in or verifies a phone number.",
		tier: "later",
		scope: "person",
		release1: false,
		readiness: "ready",
		implementation: "Today the code goes by SMS through the MSG91 widget. This moves it to WhatsApp as an authentication template.",
		variables: ["otp_code", "otp_minutes"],
		whatsapp: {
			category: "authentication",
			body: "{{otp_code}} is your Carepath verification code. It expires in {{otp_minutes}} minutes. Do not share it.",
		},
		email: {
			subject: "Your verification code is {{otp_code}}",
			body: "Your Carepath verification code is {{otp_code}}. It expires in {{otp_minutes}} minutes. Do not share it with anyone." + SIGN_OFF,
		},
	},

	// ------------------------------------------------------------------ admin
	{
		id: "admin-application-waiting",
		audience: "admin",
		title: "New application waiting for review",
		trigger: "A provider submits an application that needs review. Goes to the admins of the Service it is for, not to every admin.",
		tier: "must",
		scope: "service-admins",
		release1: true,
		readiness: "ready",
		implementation: "Application submission, when the application lands as pending (osteopathy/onboarding.server.ts).",
		variables: ["applicant_name", "service_name", "review_link"],
		whatsapp: {
			category: "utility",
			body: "New {{service_name}} application from {{applicant_name}} is waiting for review: {{review_link}}",
		},
		email: {
			subject: "New {{service_name}} application: {{applicant_name}}",
			body: "{{applicant_name}} applied to join {{service_name}} and is waiting for review.\n\nReview it: {{review_link}}" + SIGN_OFF,
		},
	},
	{
		id: "admin-feedback",
		audience: "admin",
		title: "Feedback submitted",
		trigger: "A provider sends feedback from the in-app form.",
		tier: "later",
		scope: "platform",
		release1: false,
		readiness: "ready",
		implementation: "submitFeedback (provider-app/profile-settings/feedback.server.ts).",
		variables: ["feedback_category", "feedback_summary"],
		whatsapp: { category: "utility", body: "New feedback ({{feedback_category}}): {{feedback_summary}}" },
		email: {
			subject: "New feedback: {{feedback_category}}",
			body: "A provider sent feedback.\n\nType: {{feedback_category}}\n\n{{feedback_summary}}" + SIGN_OFF,
		},
	},
	{
		id: "admin-delivery-failures",
		audience: "admin",
		title: "Messages failing to deliver",
		trigger: "The same kind of message fails to deliver repeatedly.",
		tier: "later",
		scope: "platform",
		release1: false,
		readiness: "needs-feature",
		implementation: "Needs the send function to record delivery attempts and failure counts first.",
		variables: ["failed_channel", "failed_count", "recipient"],
		whatsapp: {
			category: "utility",
			body: "{{failed_count}} {{failed_channel}} messages failed in a row. Last recipient: {{recipient}}.",
		},
		email: {
			subject: "{{failed_channel}} messages are failing",
			body: "{{failed_count}} {{failed_channel}} messages failed in a row. The last recipient was {{recipient}}." + SIGN_OFF,
		},
	},
];

/** Fills `{{variables}}` with their example values for the preview. */
export function fillExamples(text: string): string {
	return text.replace(/\{\{(\w+)\}\}/g, (match, name: string) => VARIABLE_EXAMPLES[name] ?? match);
}

/** The `{{variables}}` a piece of text uses, in order, without repeats. */
export function variablesIn(text: string): string[] {
	return [...new Set([...text.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]))];
}
