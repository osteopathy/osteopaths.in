/** What "ready" means for a provider profile. Only ready profiles count toward the 100. */
export const READY_CHECKLIST = [
	"Name and a clear, recent photo",
	"A bio of at least two sentences in plain words",
	"At least one Offering with a duration and a price",
	"Weekly hours set, and a location with a real address",
	"Qualification evidence uploaded and accepted by a reviewer",
	"Verified phone number, and a contact number patients can use",
	"Confirmed they have checked their employment contract and their professional council's rules",
	"Profile is public",
];

export type OnboardingStep = { step: string; owner: "you" | "provider"; target: string; detail: string };

export const ONBOARDING_STEPS: OnboardingStep[] = [
	{ step: "Find", owner: "you", target: "Daily, 30 minutes", detail: "Search for the Service and city on Google Maps, LinkedIn and Instagram. Add each name to the board with a link to where you found them." },
	{ step: "Message", owner: "you", target: "About 30 a week", detail: "A short personal message on WhatsApp or Instagram. Warm introductions first. Use the first script below." },
	{ step: "15-minute demo", owner: "you", target: "Within 3 days of a reply", detail: "Share your screen: show a profile, a booking, and the provider's own dashboard. Use the demo outline below." },
	{ step: "Apply", owner: "provider", target: "Same day as the demo", detail: "They apply on the site. Stay on the call while they do the first screen, so they do not drop off." },
	{ step: "Review", owner: "you", target: "Within 24 hours", detail: "Check identity, qualification evidence, photo and bio. Approve, or tell them exactly what to fix." },
	{ step: "Profile session", owner: "you", target: "Within 3 days of approval", detail: "A 30-minute screen share: Offerings, hours, location, photo. End with their profile ready to take bookings." },
	{ step: "Go live and share kit", owner: "you", target: "Same day", detail: "Send their link, QR code and the WhatsApp message to send to their existing clients." },
	{ step: "Day 7 check-in", owner: "you", target: "One week after go-live", detail: "Ask how it went, whether they got bookings, and fix any rough edge." },
	{ step: "Day 30 check-in", owner: "you", target: "One month after go-live", detail: "Ask for a testimonial, a colleague to introduce, and any feature they want." },
];

export type Script = { id: string; title: string; when: string; text: string };

export const SCRIPTS: Script[] = [
	{
		id: "outreach",
		title: "First message to a provider",
		when: "A WhatsApp or Instagram message to someone you have found or been introduced to.",
		text: "Hi [Name], I am [Your name]. I am building [Brand], a place where patients in [City] can find and book trusted [Service] practitioners directly. I came across your work at [where you found them] and liked [one real detail]. Would you be open to a 15-minute call this week? I will show you how a profile and booking page would look for you. [Add your pricing line here.]",
	},
	{
		id: "follow-up",
		title: "Follow-up after no reply",
		when: "Three days after the first message, once.",
		text: "Hi [Name], a quick follow-up in case my message got buried. I would love to show you [Brand] for 15 minutes, no commitment. If now is not the right time, just say so and I will not message again. Thank you for your time.",
	},
	{
		id: "demo",
		title: "Demo call outline (15 minutes)",
		when: "Share your screen. Keep it to one idea per minute.",
		text: "1. (1 min) Ask: how do patients book with you today, and what is the most annoying part?\n2. (3 min) Show a finished profile of a provider in their Service.\n3. (3 min) Show a patient booking from a phone, start to finish.\n4. (3 min) Show their dashboard: confirm a booking, set hours, see the Activity log.\n5. (2 min) Show the share kit: their link, QR code and the message to send their own clients.\n6. (3 min) Questions, then agree the next step: apply now while we are on the call.",
	},
	{
		id: "profile-session",
		title: "Profile session agenda (30 minutes)",
		when: "After approval, on a screen share.",
		text: "1. Photo and bio: replace anything weak.\n2. Offerings: at least one, with a duration and a price.\n3. Weekly hours and the clinic address.\n4. Qualification evidence, if anything is missing.\n5. Open their public page on a phone together and book a test appointment.\n6. Send their share kit and agree the first thing they will do this week: message 20 existing clients.",
	},
	{
		id: "client-message",
		title: "Message a provider sends to their own clients",
		when: "In their go-live week, to about 20 existing clients.",
		text: "Hi [Client], you can now book appointments with me online at [link]. Pick a time that suits you, and you will get a confirmation straight away. If you prefer, you can still message me here.",
	},
	{
		id: "referral",
		title: "Asking a provider to introduce a colleague",
		when: "At the day 30 check-in, or whenever a provider tells you things are going well.",
		text: "Hi [Name], I am really glad it is going well. Is there a colleague you trust who might also like a page like yours? If you introduce them, I will feature you both this week. A single line from you saves me a lot of cold messages.",
	},
];

export const PROVIDER_SOURCES = [
	"Your existing 24 providers: ask each for two introductions",
	"Google Maps listings for the Service and city (clinics and solo practitioners)",
	"LinkedIn search for the Service plus the city",
	"Instagram accounts of local clinics and practitioners",
	"Alumni groups and teachers at local physiotherapy and naturopathy colleges",
	"WhatsApp groups for practitioners in the city (join as yourself and be useful first)",
	"Yoga studios, gyms and wellness centres that already refer to practitioners",
];

export const COMMON_QUESTIONS = [
	{ question: "I already get patients from other places.", answer: "You keep all of that. This gives you your own page and a booking link you control, which you can put in your bio and send to existing clients." },
	{ question: "I do not have time to set up.", answer: "We set it up together in 30 minutes on a call, and you only update your hours when they change." },
	{ question: "What does it cost?", answer: "[Write your pricing answer once, and use it everywhere.]" },
	{ question: "Who sees my patients' details?", answer: "Only you. Another practitioner never sees your clients, history or notes." },
	{ question: "What if a patient does not turn up?", answer: "You can mark a no-show, and reminders reduce them. Patients get a confirmation and a reminder." },
];

// --------------------------------------------------------------------------- social

export const SOCIAL_PLATFORMS = [
	{ name: "Instagram", role: "Main channel", detail: "Reels and carousels for patients, with the city tagged. Stories for provider introductions and links." },
	{ name: "WhatsApp Channel", role: "Patients, once a week", detail: "A short tip and a new provider each week. Easy to forward, which is how people share in India." },
	{ name: "LinkedIn", role: "Recruiting providers", detail: "Founder updates and short provider stories. This is where practitioners will see you before they reply." },
	{ name: "YouTube Shorts", role: "Free reach", detail: "Post the same Reel you already made. No extra work." },
];

export const CONTENT_PILLARS = [
	{ name: "Meet the practitioner", share: 30, idea: "A one-minute introduction: who they help, how they work, and what a first visit is like." },
	{ name: "What to expect and when to go", share: 30, idea: "Plain answers: what an osteopath treats, when to see a physiotherapist, what a first session involves." },
	{ name: "Patient stories", share: 15, idea: "A short, real story with written consent. No before and after claims." },
	{ name: "Behind the build", share: 15, idea: "You, building this: what you learned, what you changed because a provider asked." },
	{ name: "Offers and events", share: 10, idea: "A free talk, a partner offer, a new provider in the city." },
];

export const POSTING_RHYTHM = [
	{ phase: "Weeks 1 to 3", perWeek: "Teasers only, 1 to 2 posts", note: "Make the profiles and templates. Do not announce yet." },
	{ phase: "Weeks 4 to 6", perWeek: "3 posts", note: "Provider spotlights and what to expect. Open the waitlist." },
	{ phase: "Weeks 7 to 9", perWeek: "4 posts", note: "Soft launch. Ask for feedback in every post." },
	{ phase: "Weeks 10 to 12", perWeek: "5 posts, daily in launch week", note: "Public launch, creators, stories each evening." },
	{ phase: "Weeks 13 to 15", perWeek: "4 posts", note: "Community event, testimonials week, launch story." },
];

export const WEEKLY_THEMES: Array<{ week: number; theme: string; hook: string }> = [
	{ week: 1, theme: "Set up", hook: "Handles, bio and link ready. No public posts yet." },
	{ week: 2, theme: "The problem", hook: "Why finding a good practitioner is harder than it should be." },
	{ week: 3, theme: "Meet the founder", hook: "What we are building and why, with the first two provider faces." },
	{ week: 4, theme: "Meet the practitioner", hook: "A one-minute introduction to your first featured provider." },
	{ week: 5, theme: "What to expect", hook: "Your first visit, step by step. Two Reels." },
	{ week: 6, theme: "Waitlist open", hook: "First bookings are coming. Join the waitlist." },
	{ week: 7, theme: "Soft launch", hook: "Book your first visit. Tell us what is confusing." },
	{ week: 8, theme: "A patient story", hook: "One real story, and how to book in three taps." },
	{ week: 9, theme: "Myth versus fact", hook: "Common beliefs about back pain, posture and treatment, answered by providers." },
	{ week: 10, theme: "Launch week", hook: "A post a day: launch video, provider montage, founder note, how to book." },
	{ week: 11, theme: "Creators", hook: "Joint Reels and takeovers with local wellness voices." },
	{ week: 12, theme: "Provider stories", hook: "Three practitioners, three different reasons they joined." },
	{ week: 13, theme: "Community", hook: "A free talk or Q and A with two providers, advertised for a week." },
	{ week: 14, theme: "Testimonials", hook: "A patient story a day for a week, with consent." },
	{ week: 15, theme: "Thank you", hook: "The launch story, the first numbers, and what is next." },
];

export const POST_IDEAS = [
	"Three questions to ask before booking any practitioner",
	"What an osteopath actually does in a first session",
	"Physiotherapy or osteopathy: which one for neck pain?",
	"A day in the life of a practitioner, filmed on a phone",
	"Five desk stretches from one of our providers",
	"How to read a practitioner's profile and what to look for",
	"Why we ask every provider for proof of their qualification",
	"A provider answers your questions in a Story Q and A",
	"How booking works in three taps",
	"Meet the newest practitioner in the city",
	"Myth versus fact: cracking joints and back pain",
	"What to wear and bring to a first appointment",
	"A patient tells us why they booked, in their own words (with consent)",
	"What we got wrong this week and fixed",
	"A free talk at a local studio: save your spot",
];

export const SOCIAL_GUARDRAILS = [
	"Never promise a cure or a result. Describe what a practitioner does, not what it guarantees.",
	"No before-and-after claims, and no medical advice for a specific condition.",
	"Use a real patient's name, photo or story only with their written consent, and let them withdraw it.",
	"Say a qualification only after a reviewer has checked the evidence.",
	"Health advertising has its own rules in India. Ask your lawyer to look at the first ten posts and the launch video.",
	"Reply to every comment and message. A slow reply costs more trust than a missing post.",
];

export const SOCIAL_ROUTINE = [
	{ when: "Sunday, 90 minutes", what: "Film the week's clips in one go. One session gives five pieces: a Reel, a carousel, two stories and a WhatsApp tip." },
	{ when: "Monday, 30 minutes", what: "Review the numbers and plan the week. Schedule posts for the week." },
	{ when: "Daily, 15 minutes", what: "Reply to comments and messages. Share one story from a provider or patient." },
	{ when: "Friday, 20 minutes", what: "Send the WhatsApp Channel tip and thank the providers who shared your posts." },
];

export const PARTNER_IDEAS = [
	{ who: "Yoga and Pilates studios", offer: "A profile page for their trainers, a free talk for members, a studio-tagged booking link." },
	{ who: "Gyms and sports clubs", offer: "A recommended practitioner for injuries, and a members' discount day." },
	{ who: "Physiotherapy and naturopathy colleges", offer: "A guest talk by a provider, and an early profile for graduating students." },
	{ who: "Residents' associations and societies", offer: "A health talk in the society hall and a booking link for residents." },
	{ who: "Workplace wellbeing teams", offer: "A posture and back-care session for staff, then bookings for those who want more." },
	{ who: "Local doctors' and pharmacists' groups", offer: "A trusted referral list for patients who need physical therapy." },
];
