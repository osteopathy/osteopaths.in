export type Category =
	| "product"
	| "trust"
	| "ops"
	| "analytics"
	| "brand"
	| "content"
	| "providers"
	| "social"
	| "partnerships"
	| "launch";
export type Owner = "you" | "helper";
export type Priority = "must" | "should";

export const CATEGORY_LABELS: Record<Category, string> = {
	product: "Product and technology",
	trust: "Legal and trust",
	ops: "Support and operations",
	analytics: "Analytics and search",
	brand: "Brand and social setup",
	content: "Content",
	providers: "Provider onboarding",
	social: "Social media",
	partnerships: "Partnerships",
	launch: "Launch and review",
};

export type Task = {
	id: string;
	week: number;
	category: Category;
	priority: Priority;
	owner: Owner;
	title: string;
	detail: string;
	/** Part of the clean-launch preparation list. */
	prep: boolean;
};

export type Phase = { id: string; name: string; weeks: [number, number]; goal: string };

export const PHASES: Phase[] = [
	{ id: "foundations", name: "Foundations", weeks: [1, 3], goal: "Fix what is broken, make every existing profile bookable, and be able to measure what happens." },
	{ id: "buzz", name: "Pre-launch buzz and recruiting", weeks: [4, 6], goal: "Build a waitlist, post steadily, and recruit the first new providers one by one." },
	{ id: "soft", name: "Soft launch in the city", weeks: [7, 9], goal: "Open to a small, friendly audience. Watch every booking and fix what breaks." },
	{ id: "public", name: "Public launch", weeks: [10, 12], goal: "Announce publicly, switch on referrals, and keep a steady content rhythm." },
	{ id: "grow", name: "Grow and prove", weeks: [13, 15], goal: "Double down on what works, hit the week-15 targets, and decide the next city." },
];

export function phaseOf(week: number): Phase {
	return PHASES.find((phase) => week >= phase.weeks[0] && week <= phase.weeks[1]) ?? PHASES[0];
}

/** What the database showed on 2026-10-03. */
export const STARTING_POINT = {
	checkedOn: "2026-10-03",
	providers: 24,
	public: 19,
	unlisted: 1,
	private: 4,
	bookableToday: 10,
	fullyReady: 3,
	withPhoto: 8,
	withBio: 18,
	withOffering: 10,
	withWeeklyHours: 11,
	withCredentials: 1,
	testimonials: 0,
	appointments: 12,
	appointmentProviders: 5,
	articles: 2,
	topCities: [
		{ city: "Bengaluru", providers: 4 },
		{ city: "Cuttack", providers: 3 },
		{ city: "Gangānagar", providers: 2 },
	],
	services: [
		{ name: "Osteopathy", providers: 10 },
		{ name: "Physiotherapy", providers: 4 },
		{ name: "Naturopathy", providers: 3 },
		{ name: "Craniosacral Therapy", providers: 3 },
		{ name: "Acupuncture & Guasha Therapy", providers: 3 },
		{ name: "Kaal Gyan", providers: 1 },
	],
};

/** The aims the user chose: 100 providers and 5,000 monthly visitors by week 15, one city, organic only, one person. */
export const GOALS = {
	providers: 100,
	monthlyVisitors: 5000,
	defaultCity: "Bengaluru",
	budget: "Organic only: time, posts, partnerships and referrals",
	team: "One person, with occasional help",
};

export type WeekTargets = {
	week: number;
	/** Providers whose profile is ready to take bookings (photo, bio, an Offering, hours, location). */
	providersReady: number;
	weeklyVisitors: number;
	weeklyBookings: number;
	followers: number;
	waitlist: number;
};

/** Cumulative providers, then per-week visitors and bookings, followers and waitlist. Week 3 is "all 24 existing providers ready". */
export const TARGETS: WeekTargets[] = [
	{ week: 1, providersReady: 3, weeklyVisitors: 50, weeklyBookings: 2, followers: 0, waitlist: 0 },
	{ week: 2, providersReady: 12, weeklyVisitors: 60, weeklyBookings: 2, followers: 0, waitlist: 0 },
	{ week: 3, providersReady: 24, weeklyVisitors: 80, weeklyBookings: 3, followers: 50, waitlist: 0 },
	{ week: 4, providersReady: 28, weeklyVisitors: 120, weeklyBookings: 4, followers: 120, waitlist: 30 },
	{ week: 5, providersReady: 34, weeklyVisitors: 160, weeklyBookings: 5, followers: 250, waitlist: 80 },
	{ week: 6, providersReady: 40, weeklyVisitors: 220, weeklyBookings: 8, followers: 400, waitlist: 150 },
	{ week: 7, providersReady: 46, weeklyVisitors: 300, weeklyBookings: 12, followers: 520, waitlist: 220 },
	{ week: 8, providersReady: 53, weeklyVisitors: 400, weeklyBookings: 16, followers: 620, waitlist: 290 },
	{ week: 9, providersReady: 60, weeklyVisitors: 500, weeklyBookings: 22, followers: 720, waitlist: 360 },
	{ week: 10, providersReady: 68, weeklyVisitors: 700, weeklyBookings: 33, followers: 850, waitlist: 450 },
	{ week: 11, providersReady: 75, weeklyVisitors: 850, weeklyBookings: 42, followers: 980, waitlist: 540 },
	{ week: 12, providersReady: 82, weeklyVisitors: 1100, weeklyBookings: 52, followers: 1100, waitlist: 620 },
	{ week: 13, providersReady: 88, weeklyVisitors: 1200, weeklyBookings: 58, followers: 1250, waitlist: 700 },
	{ week: 14, providersReady: 94, weeklyVisitors: 1300, weeklyBookings: 62, followers: 1400, waitlist: 780 },
	{ week: 15, providersReady: 100, weeklyVisitors: 1400, weeklyBookings: 70, followers: 1500, waitlist: 850 },
];

/** Where the week-15 visitors should come from. Adds up to 100. */
export const TRAFFIC_SOURCES = [
	{ source: "Providers sharing their own link with their clients", share: 35, how: "The biggest lever. Every ready provider gets a link, a QR code and a ready-made WhatsApp message." },
	{ source: "Instagram and WhatsApp Channel", share: 25, how: "Reels, carousels and stories that point to a profile or the city page, with a tagged link." },
	{ source: "Search (Google)", share: 20, how: "City and Service pages, provider profiles, and a few useful articles. Slow at first, steady later." },
	{ source: "Partners and referrals", share: 15, how: "Yoga studios, gyms, colleges and workplaces that recommend a provider, and patients telling friends." },
	{ source: "Direct and other", share: 5, how: "People typing the name, or links from places you do not track." },
];

/**
 * The steps from a visitor to a booking. The rates are high for a website because
 * about a third of visitors arrive from a provider's own message to their own clients,
 * people who already know the provider and want to book.
 */
export const FUNNEL_RATES = { profileView: 0.55, tapBook: 0.18, complete: 0.5 };

export const VISITOR_FUNNEL = [
	{ step: "Visits the site", detail: "Every visitor" },
	{ step: "Opens a provider profile", detail: `${Math.round(FUNNEL_RATES.profileView * 100)}% of visitors` },
	{ step: "Taps Book", detail: `${Math.round(FUNNEL_RATES.tapBook * 100)}% of profile views` },
	{ step: "Completes a booking", detail: `${Math.round(FUNNEL_RATES.complete * 100)}% of those who tap Book` },
];

/** The bookings a number of visitors should produce at the rates above. */
export function expectedBookings(visitors: number): number {
	return visitors * FUNNEL_RATES.profileView * FUNNEL_RATES.tapBook * FUNNEL_RATES.complete;
}

export type Milestone = {
	id: string;
	week: number;
	title: string;
	/** Everything here should be true to pass. */
	criteria: string[];
	/** True for the decision to go public. */
	gate?: boolean;
};

export const MILESTONES: Milestone[] = [
	{
		id: "m1-clean",
		week: 3,
		title: "Clean foundations",
		criteria: [
			"All 24 existing providers can be booked: photo, bio, at least one Offering, weekly hours and a location",
			"Production and staging are named, and the production database has every migration applied",
			"Analytics records the five key events, and a full booking works on a phone in every Service",
			"A support contact and a bug list exist, and no known bug stops a booking",
		],
	},
	{
		id: "m2-buzz",
		week: 6,
		title: "Ready to be seen",
		criteria: [
			"40 providers ready to take bookings",
			"150 people on the waitlist",
			"20 posts published, at least 400 followers",
			"3 patient testimonials with written consent",
			"WhatsApp templates approved and the email sender verified",
		],
	},
	{
		id: "m3-soft",
		week: 9,
		title: "Soft launch proven",
		gate: true,
		criteria: [
			"60 providers ready, with weekly hours kept up to date",
			"At least 22 bookings in the week, and 95% of started bookings complete",
			"No bug that stops a booking for 7 days in a row",
			"New provider applications are reviewed within 24 hours",
			"At least 8 testimonials, and a reply to every support message within a working day",
		],
	},
	{
		id: "m4-public",
		week: 10,
		title: "Public launch week",
		criteria: [
			"Announcement posted on every channel in one day, with a link that records where visitors came from",
			"Every ready provider has been sent their share kit",
			"Referral offer for providers and patients is live",
			"The weekly metrics review is happening every Monday",
		],
	},
	{
		id: "m5-scale",
		week: 12,
		title: "Steady growth",
		criteria: [
			"82 providers ready",
			"1,100 visitors in the week, from at least four different sources",
			"52 bookings in the week",
			"Two content pieces a week, kept up for four weeks",
		],
	},
	{
		id: "m6-prove",
		week: 15,
		title: "Targets met, next step chosen",
		criteria: [
			"100 providers ready",
			"5,000 visitors over the last four weeks (1,400 in week 15)",
			"70 bookings in the week",
			"A written review of what worked and what did not",
			"The next city is chosen, with its first 10 providers identified",
		],
	},
];

let counter = 0;
function task(
	week: number,
	category: Category,
	priority: Priority,
	title: string,
	detail: string,
	options: { owner?: Owner; prep?: boolean } = {},
): Task {
	counter += 1;
	return { id: `t${String(counter).padStart(2, "0")}`, week, category, priority, owner: options.owner ?? "you", title, detail, prep: options.prep ?? false };
}

export const TASKS: Task[] = [
	// ------------------------------------------------------------ week 1
	task(1, "product", "must", "Decide and write down which site is production", "There are two: wellbeing (multi-service, its own database) and osteopaths-in (older, different database). Name which one real people will use and which is for testing. Never deploy a build to a site whose database has not had its migrations. The wrong deploy on 2026-10-03 broke the older site for a few hours.", { prep: true }),
	task(1, "ops", "must", "Change the admin password and rotate any secret that was typed in a chat", "The admin password was shared in a message and the database URL was pasted in chats. Change both, check MSG91 allowed domains, and keep secrets only in Cloudflare and your password manager.", { prep: true }),
	task(1, "analytics", "must", "Add privacy-friendly analytics and name the five events", "Visit, profile view, Book tapped, booking completed, provider applied. Agree one UTM pattern for every link you share, for example source / medium / campaign, and write it down.", { prep: true }),
	task(1, "product", "must", "Test a full booking on a phone in every Service", "Search, open a profile, pick a time, book, get confirmed. Note every bug and every confusing screen. Fix the ones that stop a booking this week.", { prep: true }),
	task(1, "providers", "must", "Audit the 24 existing providers", "Today only 10 can be booked and only 3 are fully ready (photo, bio, an Offering, hours). Make a list: what is missing for each provider, and who to call.", { prep: true }),
	task(1, "launch", "must", "Choose the launch city and write the one-line promise", "The data suggests Bengaluru (4 providers, then Cuttack 3). Choose a city where you can meet providers in person and where patients are plentiful. Write one sentence: who it is for and why it is better than searching WhatsApp groups.", { prep: true }),
	task(1, "trust", "must", "Check the privacy policy and terms against what the app does", "They must match WhatsApp and email consent, health information, payments and cancellations. Book one lawyer review, including the Digital Personal Data Protection rules and a named contact for complaints.", { prep: true }),
	task(1, "ops", "must", "Open a support number or email and one place to track issues", "A single WhatsApp number or inbox for providers and patients, and a simple list (sheet or board) for bugs, provider requests and feedback.", { prep: true }),
	task(1, "brand", "should", "Reserve handles on Instagram, LinkedIn, YouTube and WhatsApp Channel", "Use the same name everywhere. Put the website link, with a tagged address, in each bio.", { prep: true }),

	// ------------------------------------------------------------ week 2
	task(2, "providers", "must", "Call the providers who cannot be booked yet", "14 have no Offering and 13 have no weekly hours. A 30-minute screen-share call each. Goal: all 24 bookable by the end of week 3.", { prep: true }),
	task(2, "providers", "must", "Get a proper photo from every provider", "Send a one-page photo guide (plain background, daylight, shoulders up). Only 8 of 24 have one today.", { owner: "helper", prep: true }),
	task(2, "product", "must", "Fix the bugs found in the week 1 test", "Booking flow first, then anything that looks broken on a small phone screen.", { prep: true }),
	task(2, "product", "must", "Set up error monitoring and an uptime check", "Free tools are enough. They should message you when the site is down or the booking page errors.", { prep: true }),
	task(2, "ops", "must", "Schedule a weekly database export and test a restore once", "A backup you have never restored is a guess.", { prep: true }),
	task(2, "product", "should", "Add the WhatsApp consent line to the booking form", "Patients agree to WhatsApp updates when they book. Part of the notifications plan.", { prep: true }),
	task(2, "analytics", "should", "Set up Google Search Console and submit the sitemap", "Check which pages Google can see, and fix any that are blocked.", { prep: true }),
	task(2, "content", "should", "Write the two How it works pages and a 10-question FAQ", "One for patients and one for providers. Plain words, one screen each, with a Book or Apply button.", { owner: "helper", prep: true }),
	task(2, "brand", "should", "Make a simple brand kit and post templates", "Logo, two colours, one font, and templates for a post, a story and a Reel cover. The /brand page is the starting point.", { owner: "helper", prep: true }),

	// ------------------------------------------------------------ week 3
	task(3, "product", "must", "Submit the first-release WhatsApp templates for approval", "The 16 must-have messages from the notifications plan. Approval takes days, so submit now. The page at /notifications-plan exports them.", { prep: true }),
	task(3, "product", "must", "Verify the email sending domain", "Needed for the email versions of the same messages.", { prep: true }),
	task(3, "providers", "must", "Finish the clean-up: all 24 providers ready", "Photo, bio, at least one Offering, weekly hours, a location. This is milestone 1.", { prep: true }),
	task(3, "content", "must", "Seed the site with content", "Five useful articles or guides from your providers. Today there are 2. Ask 5 providers for a short testimonial each, with written consent to publish it.", { prep: true }),
	task(3, "social", "must", "Write a four-week content bank of 12 posts and film the first batch", "Use the plan in the Social tab. One 30-minute filming session can give you five pieces.", { prep: true }),
	task(4, "product", "should", "Decide whether to launch with online payments or pay at the clinic", "Payments are in test mode. Going live needs verification with the payment provider and a tested refund. Pay-at-clinic is safe for launch.", {}),
	task(3, "launch", "must", "Hold the milestone 1 review", "Go through every criterion. Anything missing becomes a task for week 4.", { prep: true }),

	// ------------------------------------------------------------ week 4
	task(4, "social", "must", "Start posting three times a week", "A mix of provider spotlights, what to expect, and short founder updates. Reply to every comment within a day.", {}),
	task(4, "providers", "must", "Start provider outreach: about 30 a week", "Warm introductions first, then cold messages. Use the script in the Providers tab. Book a 15-minute demo with everyone who replies.", {}),
	task(4, "providers", "must", "Build the provider share kit", "A link with tracking, a QR code, a ready-made WhatsApp message and an Instagram story template. This is how most visitors will arrive.", { owner: "helper" }),
	task(4, "launch", "must", "Open the waitlist", "A simple form on the site for patients: phone or email and city. Target 150 by week 6.", {}),
	task(4, "partnerships", "should", "List 20 local partners and contact 5", "Yoga studios, gyms, physiotherapy colleges, residents' groups, workplaces' wellbeing teams.", {}),
	task(4, "product", "should", "Decide whether to build event registration", "The event messages in the first release need it, and nothing creates a registration today. Build it or move those messages out of release 1.", {}),

	// ------------------------------------------------------------ week 5
	task(5, "social", "must", "Publish two Reels: what to expect at a first visit", "Ask each featured provider to repost and tag you. Use the same Reel on Instagram and as a Short.", {}),
	task(5, "providers", "must", "Weekly provider routine: 30 outreach, 5 demos, help 3 profiles go live", "Keep a simple board: contacted, replied, demo, applied, live.", {}),
	task(5, "partnerships", "must", "Hold two partner conversations", "Offer something concrete: a free talk, a profile for their trainers, or a discount day for their members.", {}),
	task(5, "product", "must", "Decide on the 24-hour reminder", "Build the scheduled job, or launch without it and use the provider's confirmation message. Reminders cut missed appointments.", {}),
	task(5, "ops", "should", "Write the approval routine for new providers", "Review within 24 hours. A short checklist: identity, qualification evidence, photo, bio, first Offering.", { owner: "helper" }),
	task(5, "content", "should", "Publish the first guide and share it", "A simple, useful guide, such as when to see a physiotherapist or what an osteopath treats.", { owner: "helper" }),

	// ------------------------------------------------------------ week 6
	task(6, "launch", "must", "Hold the milestone 2 review", "40 providers ready, 150 on the waitlist, 20 posts, 3 testimonials, templates approved.", {}),
	task(6, "product", "must", "Check speed on a mid-range phone on 4G", "The home page and a profile should load in under three seconds. Fix the heaviest images and scripts.", {}),
	task(6, "analytics", "should", "Check that city pages are findable by search", "Titles, descriptions and headings for the launch city, and a short intro written for people.", { owner: "helper" }),
	task(6, "social", "must", "Prepare the soft launch announcement series", "Three posts and one story set that go out in week 7. Provider quotes work better than slogans.", {}),
	task(6, "providers", "must", "Run the second provider training", "A 30-minute group call: how to keep hours up to date, how to confirm quickly, how to share the link.", {}),
	task(6, "content", "should", "Collect the next five testimonials", "Ask patients who have already booked, with written consent.", {}),

	// ------------------------------------------------------------ week 7
	task(7, "launch", "must", "Soft launch: invite the waitlist and each provider's own clients", "Every ready provider messages about 20 of their existing clients with their link. Watch the first bookings closely.", {}),
	task(7, "social", "must", "Publish the soft launch series", "Be clear it is an early version and that you want feedback. Ask for it in the post.", {}),
	task(7, "ops", "must", "Check bookings and errors every day for two weeks", "Fix anything that stops a booking the same day. Reply to every support message within two hours in working hours.", {}),
	task(7, "analytics", "must", "Start the Monday metrics review", "Thirty minutes: visitors by source, the funnel, bookings, new providers, open bugs. Write down one thing to change.", {}),
	task(7, "providers", "must", "Weekly provider routine", "30 outreach, 5 demos, help providers go live.", {}),

	// ------------------------------------------------------------ week 8
	task(8, "content", "must", "Turn first bookings into testimonials", "Ask each satisfied patient, with written consent. Add them to the provider's profile.", {}),
	task(8, "providers", "must", "Run onboarding for the third cohort of new providers", "A live 30-minute session, then a 1-to-1 check on each profile.", {}),
	task(8, "partnerships", "should", "Run the first partner offer", "For example a free first-visit day with one studio. Track visitors with a partner link.", {}),
	task(8, "product", "must", "Fix the top five issues from the soft launch", "Use the bug list and what providers and patients told you.", {}),
	task(8, "social", "must", "Keep the posting rhythm", "Three posts a week, at least one a patient or provider story.", {}),

	// ------------------------------------------------------------ week 9
	task(9, "launch", "must", "Hold the go or no-go review for the public launch", "Check every criterion of milestone 3. If one fails, fix it and review again next week. Do not launch publicly on a broken booking flow.", {}),
	task(9, "social", "must", "Write and schedule the launch week posts", "A launch video, a provider montage, a founder note, a how-to-book walkthrough.", {}),
	task(9, "partnerships", "must", "Line up three local voices for launch week", "Wellness creators, fitness coaches or doctors' groups. Offer them early access, not payment.", {}),
	task(9, "ops", "should", "Write a short incident plan", "Who to tell, what to post on the site, and how to reach providers if bookings stop working.", { owner: "helper" }),
	task(9, "providers", "must", "Weekly provider routine", "Keep the board current, and call any provider whose hours are out of date.", {}),

	// ------------------------------------------------------------ week 10
	task(10, "launch", "must", "Public launch day", "Post on every channel in one day. Send the announcement to the waitlist. Message every provider the share kit again. Every link carries its tracking tag.", {}),
	task(10, "social", "must", "Run the launch week content", "One post a day, with a story each evening. Reply to everyone.", {}),
	task(10, "partnerships", "must", "Reach out to local media, newsletters and community groups", "Five names. Send a short note with one real patient or provider story.", {}),
	task(10, "launch", "must", "Switch on the referral offer", "Provider refers a provider and both get featured for a week. Patient refers a friend and both get a small thank-you.", {}),
	task(10, "ops", "must", "Watch the site and support closely all week", "Check bookings, errors and messages morning and evening.", {}),
	task(10, "launch", "must", "Hold the milestone 4 review at the end of launch week", "Tick each criterion: the announcement went out in one day, every ready provider has the share kit, the referral offer is live, and the Monday review is running.", {}),

	// ------------------------------------------------------------ week 11
	task(11, "content", "must", "Publish two guides a week from now on", "Choose topics from what patients actually ask. Each ends with a link to the relevant Service page.", { owner: "helper" }),
	task(11, "social", "must", "Collaborate with three creators", "Post a joint Reel or a takeover. Give them early access and a thank-you, not a fee.", {}),
	task(11, "providers", "must", "Weekly provider routine", "30 outreach, demos, go-lives. Ask the top five providers to introduce a colleague.", {}),
	task(11, "analytics", "should", "Find the best source and the weakest step of the funnel", "Put effort into the source that books most and fix the step where people drop off.", {}),
	task(11, "partnerships", "should", "Close two partnerships", "Agree a simple regular arrangement with a studio or workplace, such as a monthly talk.", {}),

	// ------------------------------------------------------------ week 12
	task(12, "launch", "must", "Hold the milestone 5 review", "82 providers, 1,100 visitors, 52 bookings, and four weeks of steady content.", {}),
	task(12, "product", "should", "Fix the three most-requested improvements", "From provider and patient feedback.", {}),
	task(12, "social", "must", "Share a patient story and a provider story each week", "Real names and photos only with written consent.", {}),
	task(12, "content", "should", "Ask every provider for a review request message", "A friendly note they send after a visit, with the link to leave a review or testimonial.", { owner: "helper" }),
	task(12, "ops", "should", "Review support messages and write answers to the common ones", "Turn the top ten questions into help articles and a pinned FAQ.", { owner: "helper" }),

	// ------------------------------------------------------------ week 13
	task(13, "analytics", "must", "Do a full funnel review", "Visitors to profile views to Book to booked, for each source. Choose one change for each weak step.", {}),
	task(13, "providers", "must", "Run a provider community call", "Share what is working, ask what is not, and recognise the most active providers.", {}),
	task(13, "launch", "should", "Shortlist the second city", "Look at where providers are already signing up, and where you can meet people.", {}),
	task(13, "social", "must", "Keep the rhythm and run one community event", "A short free talk or Q and A with two providers, advertised for a week.", {}),
	task(13, "ops", "should", "Harden operations", "Review backups, monitoring alerts, who covers when you are away, and how fast approvals are.", {}),

	// ------------------------------------------------------------ week 14
	task(14, "social", "must", "Run the testimonials campaign", "Share one patient story a day for a week, with consent. Ask followers to share theirs.", {}),
	task(14, "partnerships", "should", "Ask the best partners to introduce others", "A studio owner to another studio, a college to a sister college.", {}),
	task(14, "providers", "must", "Weekly provider routine and referrals push", "Remind providers of the referral offer and the share kit.", {}),
	task(14, "content", "should", "Publish a city guide", "For example the best ways to look after your back in the launch city, with provider tips.", { owner: "helper" }),
	task(14, "product", "should", "Plan the next release from what you learned", "Write the top five changes, with the evidence for each.", {}),

	// ------------------------------------------------------------ week 15
	task(15, "launch", "must", "Hold the milestone 6 review against the targets", "100 providers, 1,400 visitors this week and 5,000 over four, 70 bookings.", {}),
	task(15, "launch", "must", "Write the launch review", "What worked, what did not, what surprised you, and what you would do differently. Share it with providers.", {}),
	task(15, "launch", "must", "Choose the next city and the next 15 weeks", "Plan it the same way, using the numbers you now have.", {}),
	task(15, "social", "should", "Publish the launch story", "A post and a short video thanking providers and early patients, with the first results.", {}),
];

// Added after the first version, from the launch risks page. They are appended so the ids of the tasks above stay the same
// and anything already ticked in a browser still points at the right task.
TASKS.push(
	task(1, "trust", "must", "Decide which kinds of provider you will list at launch", "Read the launch risks page at /launch-risks. Medical doctors face the strictest advertising rules and the medical council does not favour aggregators. Osteopathy has no national register, and acupuncture is narrowly allowed. Choose, in writing, which professions you accept at launch and which you wait on.", { prep: true }),
	task(2, "trust", "must", "Write the provider agreement and patient terms with a lawyer", "Provider terms: accurate details, valid registration, permission from any employer, consent for testimonials, no medicines or product sales, removal rights and an indemnity. Patient terms: your role as a listing and booking platform, cancellations and refunds, and how to complain.", { prep: true }),
	task(3, "trust", "must", "Add consent and content rules to the testimonials editor", "A tick that the provider holds the patient's written consent, a plain list of what is not allowed (cure or guarantee claims, named diseases, before and after), and a review step before a new testimonial goes public.", { prep: true }),
	task(3, "trust", "must", "Publish a complaints contact and a takedown process", "One named person, one address, and a written process: pause a profile the same day, tell the provider, keep a log. Ask your lawyer for the exact response times the technology rules require.", { prep: true }),
	task(3, "trust", "must", "Write what \"verified\" means on the site", "Say only what you did, for example: a reviewer saw this qualification certificate on this date. Never say licensed or registered unless you have seen a registration and name it.", { prep: true }),
	task(3, "trust", "should", "Send the lawyer the questions from the launch risks page", "The page copies every open question, highest risk first, with your notes. Book the conversation early, because some answers (acupuncture by state, doctors, testimonials) decide who you can list.", { prep: true }),
);

export const PREP_CATEGORIES: Category[] = ["product", "trust", "ops", "analytics", "brand", "content", "providers", "launch"];

export function tasksForWeek(week: number): Task[] {
	return TASKS.filter((entry) => entry.week === week);
}

export function targetsForWeek(week: number): WeekTargets {
	return TARGETS.find((entry) => entry.week === week) ?? TARGETS[0];
}

/** Visitors over the four weeks ending at `week`. */
export function monthlyVisitors(week: number): number {
	return TARGETS.filter((entry) => entry.week > week - 4 && entry.week <= week).reduce((sum, entry) => sum + entry.weeklyVisitors, 0);
}
