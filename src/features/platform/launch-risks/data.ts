export type Topic = "employer" | "other-platforms" | "professions" | "advertising" | "liability" | "data" | "operations";
export type Risk = "high" | "medium" | "low";
/**
 * established: written in a law or regulation and widely reported.
 * reported: from news and law-firm summaries, not the primary text.
 * unclear: contested, changing, or different state by state. Ask a lawyer.
 */
export type Confidence = "established" | "reported" | "unclear";

export const TOPIC_LABELS: Record<Topic, string> = {
	employer: "Providers who work for a healthcare firm",
	"other-platforms": "Providers already on another platform",
	professions: "Who is allowed to practise",
	advertising: "Advertising, claims and testimonials",
	liability: "Our responsibility as a platform",
	data: "Patient and provider data",
	operations: "Day to day problems",
};

export type Source = { label: string; url: string };

export type Question = {
	id: string;
	topic: Topic;
	question: string;
	/** The short answer, in plain words. */
	answer: string;
	/** What could actually go wrong for the launch. */
	blocker: string;
	risk: Risk;
	confidence: Confidence;
	/** What to do about it. */
	actions: string[];
	/** Words to use when a provider asks. */
	tellProvider?: string;
	/** A question to put to a lawyer, when a lawyer has to decide. */
	lawyer?: string;
	sources: Source[];
};

/** The day these sources were read. Laws and rules change. */
export const CHECKED_ON = "2026-10-03";

export const DISCLAIMER =
	"This is general information gathered from public sources to help you plan. It is not legal advice, and it is not a substitute for a lawyer who knows Indian health and technology law. Laws and rules change, several of the sources are news or law-firm summaries rather than the official text, and some questions below are marked unclear on purpose.";

const SRC = {
	nmcAggregators: { label: "Medical Dialogues: NMC does not encourage practice through private platforms or aggregators", url: "https://medicaldialogues.in/category/latest-news/nmc-does-not-encourage-medical-practice-through-private-platform-or-aggregators-health-minister-90446" },
	nmcAdNorms: { label: "ThePrint: advertisement norms for doctors and corporate hospitals", url: "https://theprint.in/health/advertisement-norms-for-doctors-corporate-hospitals-cant-be-different-says-nmc-panel/2019838/" },
	nmc2023: { label: "Mondaq: key reforms in the NMC professional conduct regulations 2023", url: "https://www.mondaq.com/india/healthcare/1357268/regulating-medical-practice-the-key-reforms-introduced-by-the-registered-medical-practitioner-professional-conduct-regulations-2023" },
	adCompliance: { label: "Medical advertising compliance in India (2026)", url: "https://www.doublesure.health/medical-advertising-compliance-india" },
	ncahpEthics: { label: "Careers360: what NCAHP's first ethics code (draft) says", url: "https://news.careers360.com/ncahp-draft-first-ethics-code-allied-healthcare-professional-paramedical-physiotherapy-fee-optometry-nutritionist-social-media-nmc" },
	ncahpRegistration: { label: "Medical Dialogues: NCAHP draft regulations for registration", url: "https://medicaldialogues.in/news/health/doctors/national-commission-for-allied-and-healthcare-professions-issues-draft-regulations-for-registration-156263" },
	drTitle: { label: "Business Standard: who can use 'Dr' in India", url: "https://www.business-standard.com/health/who-can-use-dr-title-in-india-physiotherapists-rules-confusion-125091500549_1.html" },
	keralaDr: { label: "24law: Kerala High Court on the 'Dr' prefix for physiotherapists", url: "https://24law.in/story/doctor-title-not-exclusive-to-medical-professionals-kerala-high-court-permits-physiotherapists-and" },
	osteopathyIndia: { label: "Osteopathy Association of India: about us", url: "https://osteopathyindia.com/about-us/" },
	osteopathyAlliance: { label: "Alliance of Osteopathic Associations: India", url: "https://a-poa.com/india" },
	acupunctureCase: { label: "Indian Kanoon: Acupuncture Healers Federation v State of Tamil Nadu (2024)", url: "https://indiankanoon.org/doc/51293626/" },
	karnatakaAct: { label: "India Code: Karnataka Ayurvedic, Naturopathy, Siddha, Unani and Yoga Practitioners Act", url: "https://www.indiacode.nic.in/bitstream/123456789/7090/1/9_of_1962_(e).pdf" },
	dmrAct: { label: "Wikipedia: Drugs and Magic Remedies (Objectionable Advertisements) Act, 1954", url: "https://en.wikipedia.org/wiki/Drugs_and_Magic_Remedies_(Objectionable_Advertisements)_Act,_1954" },
	asciAyush: { label: "The South First: ASCI flags 233 misleading health ads", url: "https://thesouthfirst.com/health/from-cancer-cures-to-sexual-weakness-fixes-asci-flags-233-misleading-health-ads-to-ayush-ministry/" },
	rule170: { label: "Bar and Bench: Supreme Court on AYUSH advertising approval (Rule 170)", url: "https://www.barandbench.com/news/misleading-medical-ads-case-supreme-court-closes-case-allows-ayush-ads-without-state-approval" },
	ecomSafeHarbour: { label: "Cyril Amarchand Mangaldas: safe harbour for e-commerce platforms", url: "https://corporate.cyrilamarchandblogs.com/2021/07/safe-harbour-protection-for-e-commerce-platforms/" },
	ecomRules: { label: "Mondaq: Consumer Protection (E-Commerce) Rules, 2020", url: "https://www.mondaq.com/india/dodd-frank-consumer-protection-act/977768/consumer-protection-e-commerce-rules-2020-a-compliance-framework-in-the-digital-market" },
	dpdpPib: { label: "PIB: DPDP Rules 2025 notified", url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190655&reg=48&lang=2" },
	dpdpTimeline: { label: "DPDP commencement timeline", url: "https://dpdprules.org/timeline" },
	dpdpLegal500: { label: "Legal 500: Digital Personal Data Protection Rules 2025 notified", url: "https://www.legal500.com/intelligence/india/privacy/digital-personal-data-protection-rules-2025-%E2%80%93-notified" },
	spdi: { label: "Legal 500: what happens to the SPDI Rules after full DPDP enforcement", url: "https://www.legal500.com/intelligence/india/privacy/what-happens-to-existing-spdi-rules-after-full-dpdp-enforcement" },
	section27: { label: "Nishith Desai: non-compete clauses, protection or restraint", url: "https://www.nishithdesai.com/fileadmin/user_upload/pdfs/NDA%20In%20The%20Media/News%20Articles/Non_compete_protection_or_restraint.pdf" },
	madrasNonSolicit: { label: "Medical Buyer: Madras High Court on non-solicitation clauses in doctors' contracts", url: "https://medicalbuyer.co.in/madras-hc-deems-non-solicitation-clauses-in-doctor-job-contracts-unlawful/" },
	section27Text: { label: "Section 27, Indian Contract Act, 1872", url: "https://lawgist.in/indian-contract-act/27" },
};

export const QUESTIONS: Question[] = [
	// ------------------------------------------------------------ employer
	{
		id: "employer-object",
		topic: "employer",
		question: "A provider works for a hospital or clinic. Can their employer object to them using our site?",
		answer:
			"No law stops a practitioner from having their own page. The risk is their employment contract and their employer's policy. Rules that bind someone while they are employed, such as no outside practice or a duty to tell the employer, are generally enforceable. Rules that stop them practising after they leave are generally not enforceable under Section 27 of the Contract Act.",
		blocker: "A provider joins, then withdraws when HR or a manager notices, or is warned by their employer. Several providers at one firm could leave together.",
		risk: "high",
		confidence: "reported",
		actions: [
			"Ask every provider to read their own contract and any outside-work policy before they apply, and record that they confirmed it.",
			"Add a line to the provider terms: the provider is responsible for having the permission they need from any employer.",
			"Never use an employer's name, logo or patient list on a profile.",
			"Let a provider list only their own independent practice or consulting hours, and keep employer shifts out of their availability.",
		],
		tellProvider:
			"Your page is yours, and you decide what to put on it. Please check your employment contract and any outside-work policy first, because that is where any limit would come from, not from the platform. Keep your own practice and your employer's work separate: use your own clinic or consulting address, your own photo and your own hours.",
		lawyer: "How should our provider terms handle employer permission and outside work, and what should we ask a provider to confirm when they apply?",
		sources: [SRC.section27, SRC.section27Text, SRC.madrasNonSolicit],
	},
	{
		id: "employer-name",
		topic: "employer",
		question: "Can a provider show the hospital or clinic they work at on their profile?",
		answer:
			"Saying where someone works is usually fine if it is true and they are allowed to say it. Using a firm's logo, or wording that suggests the firm endorses the platform or the provider's private practice, can cause a complaint about trademark use or misleading the public.",
		blocker: "A hospital sends a legal notice about its name or logo, or says a doctor is using its reputation for private work.",
		risk: "medium",
		confidence: "reported",
		actions: [
			"Allow a plain text mention of past or current workplaces only if the provider confirms they may.",
			"Do not allow employer logos or photos of employer premises.",
			"Never imply an employer, hospital or association endorses the platform.",
		],
		tellProvider: "You can say where you trained and have worked, in plain text. Please do not use your employer's logo or photos of their premises unless they have agreed in writing.",
		lawyer: "What wording and checks keep us safe when providers mention employers, and what should our takedown process promise?",
		sources: [SRC.section27],
	},
	{
		id: "employer-patients",
		topic: "employer",
		question: "Can a provider bring their employer's patients to us?",
		answer:
			"They should not. Patient lists and records at their employer belong to the employer, and privacy rules apply to them. A provider should invite only people who have chosen to follow them, or who know them personally. Courts have been strict about clauses that stop a doctor treating anyone after leaving, but copying patient data is a separate issue.",
		blocker: "A hospital accuses a provider, and us, of taking its patient data or soliciting its patients.",
		risk: "high",
		confidence: "reported",
		actions: [
			"Never offer a feature that imports patient lists from a hospital or clinic system.",
			"Write into the provider terms that they may add only patients they are entitled to contact.",
			"In the share kit, tell providers to message people who have their own number or chat, not employer lists.",
		],
		tellProvider: "Invite only people who already know you and have your number, not anyone from your employer's records. That keeps you and the patients safe.",
		lawyer: "Which wording on patient lists and solicitation should the provider terms include?",
		sources: [SRC.madrasNonSolicit, SRC.section27],
	},

	// ------------------------------------------------------------ other platforms
	{
		id: "other-listed",
		topic: "other-platforms",
		question: "A provider is already on another platform. Is that a problem?",
		answer:
			"No law stops a practitioner being listed in more than one place. The only limit would be a clause in their agreement with the other platform, such as exclusivity. We do not need to ask for exclusivity.",
		blocker: "A provider is told by the other platform to remove their page here, or has to choose between us. Or a provider is nervous and does not apply.",
		risk: "low",
		confidence: "reported",
		actions: [
			"Do not ask for exclusivity in the first version of the terms.",
			"Ask the provider to confirm they have checked any exclusivity clause in their other agreements.",
			"Be plain that they can leave and take their client list with them.",
		],
		tellProvider: "You can be on more than one platform, and we do not ask for exclusivity. If another agreement you signed says otherwise, that is worth checking, and you can leave us any time.",
		lawyer: "Should our terms say anything about exclusivity, and what do we say if another platform complains?",
		sources: [SRC.section27],
	},
	{
		id: "other-copy",
		topic: "other-platforms",
		question: "Can we copy provider details or reviews from another platform or Google?",
		answer:
			"No. Reviews and listings belong to others, and copying them can breach copyright, the other site's terms and privacy. Build every profile from what the provider gives you directly, and ask them for their own testimonials with consent.",
		blocker: "A cease-and-desist notice, a takedown, or a provider upset to find their other profile copied into ours.",
		risk: "medium",
		confidence: "reported",
		actions: [
			"Build profiles from the provider's own words, photos and documents only.",
			"Do not scrape other sites for names, photos, reviews or ratings.",
			"Do not show another platform's rating next to a provider.",
		],
		tellProvider: "We only use what you give us, and nothing is copied from other sites.",
		sources: [],
		lawyer: "What are the risks of listing a provider we found publicly before they have applied?",
	},
	{
		id: "other-compare",
		topic: "other-platforms",
		question: "Can we compare ourselves to other platforms in our marketing?",
		answer:
			"Keep comparisons factual and provable, and do not use another company's name or logo in ads. Advertising self-regulation and trademark law both apply. The safer approach for a launch is to describe what you do, not what others do badly.",
		blocker: "A complaint to the advertising council or a trademark notice from a larger company in the middle of launch week.",
		risk: "low",
		confidence: "unclear",
		actions: ["Do not name competitors in posts or videos.", "Describe your own benefits, with proof, instead of comparing."],
		lawyer: "Is there any comparison we may safely make in marketing?",
		sources: [SRC.adCompliance],
	},

	// ------------------------------------------------------------ professions
	{
		id: "doctors-listing",
		topic: "professions",
		question: "Can registered medical doctors (MBBS) be listed on a site like ours?",
		answer:
			"This is the most sensitive area. The 2002 medical council code is the one in force: the 2023 NMC regulations were put on hold in August 2023. Under the 2002 code a doctor must not solicit patients or advertise in a way that promotes themselves. The NMC has said it does not encourage practice through private platforms and aggregators, and listings that sell visibility or patient leads are treated as indirect advertising.",
		blocker: "A medical council writes to a listed doctor, or a doctor is told to remove their profile. Doctors may refuse to join. Ratings, rankings and paid placement raise the risk.",
		risk: "high",
		confidence: "reported",
		actions: [
			"For the launch, list practitioners from allied health and AYUSH professions first, and decide deliberately before listing MBBS doctors.",
			"If you list doctors, never charge for placement, ranking, leads or per-booking fees without legal advice, and do not rank or rate them.",
			"Keep doctor profiles factual: name, registration number, qualifications, address, timings, fees.",
			"Ask each doctor to confirm they have checked their medical council's rules.",
		],
		tellProvider: "Please check your medical council's rules on listings before you join. We keep profiles factual and we do not sell ranking or patient leads.",
		lawyer: "May we list MBBS doctors at all, and under what fee model and profile contents?",
		sources: [SRC.nmcAggregators, SRC.nmcAdNorms, SRC.nmc2023, SRC.adCompliance],
	},
	{
		id: "physio-rules",
		topic: "professions",
		question: "What rules apply to physiotherapists?",
		answer:
			"Physiotherapy is regulated under the National Commission for Allied and Healthcare Professions Act, 2021, which came into force on 25 May 2021, with a physiotherapy council under it. A draft code of conduct reported in 2026 would bar soliciting patients directly or indirectly, require fees to be shown, and ban endorsements and bought followers. It is a draft, so it may change.",
		blocker: "If the draft becomes binding, some features (testimonials, ratings, promotions) may need to change, and physiotherapists may hesitate to join.",
		risk: "medium",
		confidence: "reported",
		actions: [
			"Show each provider's fees on their page (also good practice).",
			"Watch for the final version of the NCAHP conduct regulations and review them when published.",
			"Do not buy followers or fake reviews, ever.",
		],
		tellProvider: "Physiotherapy is regulated by the national allied health commission. We show your fees and your qualifications, and we do not sell ranking. Please check your council's code too.",
		lawyer: "Will the final NCAHP code allow testimonials and a booking platform, and what must change if so?",
		sources: [SRC.ncahpEthics, SRC.ncahpRegistration],
	},
	{
		id: "dr-title",
		topic: "professions",
		question: "Can a physiotherapist be shown as 'Dr' on their profile?",
		answer:
			"The position is unsettled. The Act is reported to allow physiotherapists to use 'Dr' as a prefix with 'PT' after the name, and a Kerala High Court judgment in January 2026 said the title is not exclusive to doctors of modern medicine. But press coverage in 2025 also described confusion, and rules have not settled everywhere.",
		blocker: "A complaint that a profile misleads patients into thinking someone is a medical doctor.",
		risk: "medium",
		confidence: "unclear",
		actions: [
			"Show a title exactly as the provider registered it, with their qualification, for example 'Dr. Name, PT' for a physiotherapist.",
			"Do not add 'Dr' automatically to anyone.",
			"Always show the qualification and the type of practitioner beside the name.",
		],
		tellProvider: "We show your title the way you are registered, with your qualification and the type of practitioner next to it, so patients know exactly who they are booking.",
		lawyer: "Which titles may we display for each profession, and in which states?",
		sources: [SRC.drTitle, SRC.keralaDr],
	},
	{
		id: "osteopathy-status",
		topic: "professions",
		question: "Is osteopathy a regulated profession in India?",
		answer:
			"From what I could find, no. There is no statutory body that registers osteopaths in India. The Osteopathy Association of India describes itself as the regulating and accrediting body for osteopathic practice and courses, but it appears to be a professional association rather than a body created by law. That means the word 'osteopath' has no legal protection here, and a profile cannot truthfully say 'licensed osteopath'.",
		blocker: "Osteopathy is your largest service (10 of 24 providers). A regulator, a competitor or a patient complaint could question who may treat, what a profile may claim, and whether the platform vouches for people it cannot check against a register.",
		risk: "high",
		confidence: "unclear",
		actions: [
			"Never write 'licensed' or 'registered osteopath' unless the provider holds a registration you have seen, and name that registration.",
			"Show what you actually verified: the qualification and issuing school, and that a reviewer saw the certificate.",
			"Ask osteopaths for any additional registration they hold (physiotherapy, medical, AYUSH) and show it.",
			"Do not let an osteopath profile claim to diagnose or treat named diseases.",
			"Ask your lawyer and the Osteopathy Association of India what the current position is before the public launch.",
		],
		tellProvider: "Osteopathy is not registered under a national law in India, so we show exactly what we have checked: your qualification, where you studied, and any registration you hold. We cannot call anyone 'licensed' when there is no licence to hold.",
		lawyer: "What may we say about an osteopath's qualifications, and may we describe what they treat?",
		sources: [SRC.osteopathyIndia, SRC.osteopathyAlliance],
	},
	{
		id: "acupuncture-naturopathy",
		topic: "professions",
		question: "Who may practise acupuncture and naturopathy?",
		answer:
			"Naturopathy practitioners are generally registered with their state's AYUSH or naturopathy council, with qualifications such as BNYS. Acupuncture is more restricted and contested: reports say registered BNYS graduates are eligible, and a Tamil Nadu High Court case in 2024 dealt with acupuncture practice. The rules differ by state.",
		blocker: "Three of your providers offer acupuncture and Guasha, and three offer naturopathy. If a state treats some of them as not entitled to practise, listing them could draw a complaint against them and against us.",
		risk: "high",
		confidence: "unclear",
		actions: [
			"Require a state registration number and certificate for naturopathy and acupuncture practitioners, and show it.",
			"Keep a short, written list of which professions and qualifications you accept, by state.",
			"If a practitioner has no registration you can check, do not list them until a lawyer has advised.",
			"Ask your lawyer to confirm the position for acupuncture in each state where you launch.",
		],
		tellProvider: "For naturopathy and acupuncture we ask for your state registration and show it on your page. If you are not sure whether your qualification is enough in your state, check before you apply.",
		lawyer: "Which qualifications and registrations are lawful for acupuncture, Guasha and naturopathy in the city and state where we launch?",
		sources: [SRC.acupunctureCase, SRC.karnatakaAct],
	},
	{
		id: "other-services",
		topic: "professions",
		question: "What about craniosacral therapy and Kaal Gyan?",
		answer:
			"I could not find a specific rule for craniosacral therapy, which is usually a complementary therapy with no statutory register. Kaal Gyan is a Service in the product that I could not identify from the code, so I cannot say which rules apply. What matters is what the practitioner claims to do.",
		blocker: "Claims of treating or curing conditions can bring health advertising law into play for any service, regulated or not.",
		risk: "medium",
		confidence: "unclear",
		actions: [
			"Write down, in one paragraph each, what craniosacral therapy and Kaal Gyan providers offer and claim.",
			"Give that paragraph to your lawyer and ask which rules apply.",
			"Apply the same rule to all Services: describe what is done, never what is cured.",
		],
		lawyer: "Which rules apply to craniosacral therapy and to Kaal Gyan, and are there claims we must not allow?",
		sources: [SRC.dmrAct],
	},

	// ------------------------------------------------------------ advertising
	{
		id: "testimonials",
		topic: "advertising",
		question: "Can providers publish patient testimonials and videos on their page?",
		answer:
			"This is a real risk, and the product now lets providers add written and video testimonials that appear publicly. Medical councils treat testimonials and self-promotion by doctors as restricted, the Drugs and Magic Remedies Act bans advertising claims about curing or preventing certain diseases, and testimonials that imply a cure can fall inside that. A patient must also have consented in writing.",
		blocker: "A testimonial that says 'cured my diabetes' or names a condition and outcome, published without consent, leads to a complaint, a takedown and bad press.",
		risk: "high",
		confidence: "reported",
		actions: [
			"Add a consent step: the provider confirms they hold written consent from the patient, and the patient may withdraw it.",
			"Add rules to the editor: no cure, guarantee, 'best' or before-and-after claims; no named diseases.",
			"Review new testimonials before they go public, at least for the first months.",
			"Keep testimonials off doctors' profiles until you have legal advice on doctors.",
			"Make it easy for anyone to report a testimonial and remove it quickly.",
		],
		tellProvider: "Testimonials must be real, with the patient's written consent, and must describe their experience, not a cure. We review them before they go live.",
		lawyer: "May providers publish testimonials and videos, for which professions, and what must the consent say?",
		sources: [SRC.dmrAct, SRC.asciAyush, SRC.adCompliance],
	},
	{
		id: "claims",
		topic: "advertising",
		question: "Can our posts and pages say we help with specific conditions?",
		answer:
			"Be careful. The Drugs and Magic Remedies (Objectionable Advertisements) Act, 1954 prohibits advertising remedies for certain diseases and conditions and misleading claims, and the Advertising Standards Council of India has flagged hundreds of health ads to the AYUSH ministry. Educational content that describes a therapy is much safer than content that promises a result for a named condition.",
		blocker: "A complaint to the advertising council or a regulator, a removed post, or an account restricted by a social platform during launch.",
		risk: "high",
		confidence: "reported",
		actions: [
			"Write about what a practitioner does and when to see one, never what it cures.",
			"Avoid named serious diseases (for example cancer, diabetes, mental illness) in any promotional post.",
			"Have your lawyer read your first ten posts and the launch video before they go out.",
			"Keep every claim you make in a note with where it came from.",
		],
		lawyer: "Please review our first ten posts and the launch video for health claims.",
		sources: [SRC.dmrAct, SRC.asciAyush],
	},
	{
		id: "ayush-ads",
		topic: "advertising",
		question: "Do AYUSH advertising rules apply to us?",
		answer:
			"Rule 170, which requires state approval before advertising AYUSH medicines, has had a confused history: the AYUSH ministry deleted it in July 2024, the Supreme Court stayed that, and later reports say the Court closed the case and allowed AYUSH ads without state approval. Those rules are aimed at advertising medicines, not at a booking platform, but they show how closely AYUSH claims are watched.",
		blocker: "Mostly an indirect effect: a provider who advertises a medicine or a remedy through our page.",
		risk: "low",
		confidence: "unclear",
		actions: ["Do not allow profiles to advertise or sell medicines, products or remedies.", "Keep Offerings to services such as consultations and sessions."],
		lawyer: "Do any current AYUSH advertising rules apply to a practitioner listing, and does the position on Rule 170 matter to us?",
		sources: [SRC.rule170],
	},

	// ------------------------------------------------------------ liability
	{
		id: "platform-liability",
		topic: "liability",
		question: "Are we responsible for what providers say and do?",
		answer:
			"As a platform that connects patients and providers you are likely an intermediary and a marketplace under the Consumer Protection (E-Commerce) Rules, 2020. You can keep the usual legal protection for third-party content only if you follow the due-diligence duties, such as a grievance contact, clear terms and acting on complaints. If you claim to verify providers, you take on responsibility for that claim.",
		blocker: "A patient is harmed or misled and names the platform, or a regulator asks who is responsible for a profile.",
		risk: "high",
		confidence: "reported",
		actions: [
			"State plainly, on the site and in the terms, that you list and book and that the practitioner provides the care.",
			"Publish a grievance contact and a complaints process, and keep a log of every complaint and what you did.",
			"Write provider terms: accurate information, valid registration, consent for testimonials, an indemnity, and removal rights.",
			"Say exactly what 'verified' means on the site, for example 'a reviewer has seen the qualification certificate on this date', and nothing more.",
			"Ask your insurance adviser about cover for the platform and whether to require providers to hold professional indemnity.",
		],
		tellProvider: "You are the one who treats patients, and you are responsible for your care and your registration. We list you and handle booking, and we respond quickly to any complaint.",
		lawyer: "How do we stay within the intermediary and marketplace rules, and how should 'verified' be worded?",
		sources: [SRC.ecomSafeHarbour, SRC.ecomRules],
	},
	{
		id: "complaints",
		topic: "liability",
		question: "What should we do when a patient, provider or regulator complains?",
		answer:
			"Have a plan before launch. A published contact, a short written process, and a rule that you can pause a profile first and investigate second will resolve most problems and shows good faith if a regulator asks.",
		blocker: "A complaint arrives on a Friday night during launch week and nobody knows who answers it.",
		risk: "medium",
		confidence: "established",
		actions: [
			"Name one person responsible for complaints and publish how to reach them.",
			"Agree what you will do within a day, for example pause the profile and tell the provider.",
			"Keep a simple log: date, who, what, what you did.",
			"Ask your lawyer for the exact response times the technology rules require.",
		],
		lawyer: "What are the exact grievance officer and response time duties that apply to us under the technology and consumer rules?",
		sources: [SRC.ecomSafeHarbour],
	},
	{
		id: "payments-money",
		topic: "liability",
		question: "Can we take payments for providers?",
		answer:
			"Holding other people's money is regulated. Payments are in test mode today, and the safest launch is pay at the clinic. If you take payments later, use the payment provider's marketplace product so that they handle the money movement, and ask your accountant about tax obligations for platforms that collect payments.",
		blocker: "Going live with payments without the right setup could break payment rules or tax rules, and a refund problem damages trust fast.",
		risk: "medium",
		confidence: "unclear",
		actions: [
			"Launch with pay at the clinic unless payments are fully checked.",
			"Before switching payments on, confirm with the payment provider how settlement and refunds work for your setup.",
			"Ask your accountant about tax registration and collection duties for platforms.",
		],
		lawyer: "What approvals or registrations do we need before collecting payments for providers?",
		sources: [],
	},

	// ------------------------------------------------------------ data
	{
		id: "data-law-now",
		topic: "data",
		question: "Which data protection law applies to health information today?",
		answer:
			"Two regimes overlap. The older one, section 43A of the IT Act and the 2011 SPDI Rules, treats health and medical information as sensitive personal data and applies now. The new Digital Personal Data Protection Act, 2023 has its Rules, notified on 13 November 2025, but most duties begin only after 18 months, in May 2027, when the old rules are also switched off.",
		blocker: "Launching without clear consent, security and a breach plan, then facing a complaint or a leak with no process.",
		risk: "high",
		confidence: "reported",
		actions: [
			"Build to the new standard now: a clear notice and consent for every piece of patient data, collect only what you need, and delete when no longer needed.",
			"Write a breach plan: who decides, who is told, and how. The new rules expect a report to the Data Protection Board within 72 hours of knowing.",
			"Name a person to handle data requests and complaints and publish how to reach them.",
			"Restrict who can see patient data: a provider sees only their own patients (the product already does this).",
		],
		lawyer: "Which obligations apply to us now, and which should we adopt early, given the 2027 start?",
		sources: [SRC.spdi, SRC.dpdpPib, SRC.dpdpLegal500, SRC.dpdpTimeline],
	},
	{
		id: "data-roles",
		topic: "data",
		question: "Who owns the patient information providers enter: us or them?",
		answer:
			"A provider decides why and how they use their own patients' information, and we store and handle it for them. In data protection terms that usually makes the provider the main responsible party and us the one processing it on their behalf, though the details need a lawyer. Your terms should say so, and should say what happens to the data if a provider leaves.",
		blocker: "A provider leaves and asks for their data, or a patient asks us to delete theirs, and the terms say nothing.",
		risk: "medium",
		confidence: "unclear",
		actions: [
			"Write a data processing section in the provider terms: who decides, what we may do, how long we keep data.",
			"Let a provider export their own client list and notes, and say so in the terms.",
			"Decide and write down what happens to data when a profile is closed.",
		],
		tellProvider: "Your patients' information is yours. Only you can see it, and you can export it whenever you leave.",
		lawyer: "How should the provider terms describe our role in handling patient information, and what is our duty on exit?",
		sources: [SRC.dpdpLegal500],
	},
	{
		id: "messaging-consent",
		topic: "data",
		question: "Do we need consent to send WhatsApp and email messages?",
		answer:
			"Yes. Collect clear consent when a patient books and when a provider signs up, record it, and let them withdraw it. The WhatsApp provider also requires patients to have opted in, and the new data law makes consent specific and plain.",
		blocker: "Messages sent without consent risk complaints, blocked templates and a suspended sending number.",
		risk: "medium",
		confidence: "reported",
		actions: [
			"Add a clear consent line to the booking form and to provider sign-up.",
			"Store when and how each person agreed, and honour withdrawal quickly.",
			"Keep reminders and confirmations (utility) separate from promotions (marketing).",
		],
		lawyer: "What consent wording and records do we need for WhatsApp and email notifications?",
		sources: [SRC.dpdpLegal500],
	},
	{
		id: "privacy-terms",
		topic: "data",
		question: "Are our privacy policy and terms good enough for launch?",
		answer:
			"They exist, but they must describe what the product really does now: WhatsApp and email consent, health information, testimonials, payments and cancellations. A policy that does not match practice is a risk in itself.",
		blocker: "A complaint that says one thing in the policy and another in the product.",
		risk: "medium",
		confidence: "established",
		actions: [
			"Re-read both against the current product and list every mismatch.",
			"Add: provider terms, a patient cancellation and refund rule, a testimonials rule, and a complaints section.",
			"Have a lawyer review the final text once, before launch.",
		],
		lawyer: "Please review our privacy policy, terms and provider agreement against how the product actually works.",
		sources: [SRC.dpdpLegal500],
	},

	// ------------------------------------------------------------ operations
	{
		id: "double-booking",
		topic: "operations",
		question: "What if a provider takes bookings on another platform too and double books?",
		answer:
			"It will happen. There is no calendar link to other platforms. Inside our system one person cannot be booked twice at the same moment, but another platform's bookings are invisible to us.",
		blocker: "A patient arrives and the provider is already with someone else. That is a bad first experience and a bad review.",
		risk: "medium",
		confidence: "established",
		actions: [
			"Tell providers to treat our calendar as the place to block times, and to block times manually for bookings from elsewhere.",
			"Keep the minimum notice setting sensible so there is time to fix a clash.",
			"Make it easy for a provider to cancel and apologise, and message the patient quickly.",
		],
		tellProvider: "Our calendar cannot see other platforms, so block the time here when you take a booking elsewhere. Keep your hours here accurate and you will avoid clashes.",
		sources: [],
	},
	{
		id: "policy-block",
		topic: "operations",
		question: "What if a provider's workplace has a social media or outside-activity policy?",
		answer:
			"Some employers limit staff from promoting private services or posting about patients. A page on a platform is not a social media post, but a provider should still check. Offer a quiet option: a profile without any posting or promotion by them.",
		blocker: "Providers who are interested hold back because they fear a policy they have not read.",
		risk: "low",
		confidence: "reported",
		actions: ["Offer a simple profile and booking link with no posting required.", "Give them a one-line explanation they can show a manager."],
		tellProvider: "You do not have to post anything. A profile and a booking link are enough, and you stay in control of what is on it.",
		sources: [SRC.section27],
	},
	{
		id: "regulator-letter",
		topic: "operations",
		question: "What if a medical council or regulator writes to a provider or to us?",
		answer:
			"Do not argue and do not delay. Let the provider remove or edit their page immediately if they want to, tell them you will help, keep a record of everything, and send the letter to your lawyer the same day.",
		blocker: "A provider panics, a post goes viral, or a reply is slow and makes things worse.",
		risk: "medium",
		confidence: "established",
		actions: [
			"Make 'pause my profile' a one-click action for providers and a quick one for you.",
			"Agree in advance that any regulator letter goes to your lawyer the same day.",
			"Keep a record of the date, the letter and what you did.",
		],
		tellProvider: "If you ever get a letter about your profile, tell us at once. We can pause it the same day and help you reply.",
		lawyer: "Who responds to a regulator, and what is the first thing we send?",
		sources: [SRC.nmcAggregators],
	},
];

export const TOP_BLOCKERS: Array<{ title: string; why: string; do: string; questionIds: string[] }> = [
	{
		title: "Doctors and the advertising rules",
		why: "The medical council code bans advertising and soliciting, and the council does not favour aggregators.",
		do: "Launch with allied health and AYUSH providers. Decide deliberately about doctors, and never sell visibility or leads.",
		questionIds: ["doctors-listing"],
	},
	{
		title: "Unregulated or contested practices",
		why: "Osteopathy has no statutory register in India, and acupuncture is narrowly allowed.",
		do: "Say exactly what you verified. Never say 'licensed' without a registration you have seen.",
		questionIds: ["osteopathy-status", "acupuncture-naturopathy", "other-services"],
	},
	{
		title: "Testimonials and health claims",
		why: "The Drugs and Magic Remedies Act and advertising rules limit claims about curing disease.",
		do: "Add consent and content rules to the testimonial editor, review before publishing, and have posts read by a lawyer.",
		questionIds: ["testimonials", "claims"],
	},
	{
		title: "Employer contracts",
		why: "Providers who are employed may not be allowed outside work, and may fear the employer.",
		do: "Make each provider confirm they have permission, and never use employer branding or patient lists.",
		questionIds: ["employer-object", "employer-name", "employer-patients"],
	},
	{
		title: "Our own liability",
		why: "A platform that lists and books can be named when something goes wrong.",
		do: "Clear intermediary terms, a complaints process, careful wording of 'verified', and insurance advice.",
		questionIds: ["platform-liability", "complaints"],
	},
	{
		title: "Patient data",
		why: "Health information is sensitive today, and the new data law's main duties begin in May 2027.",
		do: "Consent, a breach plan and a named contact now. Do not wait for 2027.",
		questionIds: ["data-law-now", "data-roles", "messaging-consent", "privacy-terms"],
	},
];

export function questionById(id: string): Question | undefined {
	return QUESTIONS.find((question) => question.id === id);
}

/** The questions a lawyer has to answer, in the order they appear, each with the question to ask. */
export function lawyerQuestions(): Array<{ id: string; topic: Topic; risk: Risk; ask: string; context: string }> {
	return QUESTIONS.filter((question) => question.lawyer).map((question) => ({
		id: question.id,
		topic: question.topic,
		risk: question.risk,
		ask: question.lawyer as string,
		context: question.question,
	}));
}
