import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { Facebook01Icon, InstagramIcon, Linkedin01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState, type ReactNode } from "react";
import ThemeToggle from "#/components/ThemeToggle";
import { publicProfileQueryOptions } from "./directory.query-options";
import { PublicBookingDialog } from "./public-booking-dialog";
import { resolvePublicBookingContact } from "./public-booking-setup";

const sectionLabels = {
	services: "01 / Your care",
	about: "02 / The practice",
	credentials: "03 / Training and trust",
	testimonials: "04 / Patient voices",
	faq: "05 / Before you visit",
} as const;

const serviceTones = ["bg-[#d9e879]", "bg-[#b9d0c5]", "bg-[#8dd2ba]"];
const statGridColumns = ["", "grid-cols-1", "grid-cols-2", "grid-cols-3"];
const osteopathyFallbackFaqs = [
	["What should I expect at my first appointment?", "Your osteopath will begin with a conversation about your health history, followed by a hands-on assessment. Treatment often begins the same day."],
	["Do I need a referral to book?", "No referral is required. Contact the practice directly to arrange your appointment."],
	["What should I wear?", "Loose, comfortable clothing that lets you move freely is best."],
	["What are your hours?", "Hours are shared in the practice details above."],
	["What if I need to reschedule?", "Get in touch as early as you can using the contact details above."],
] as const;

function genericFallbackFaqs(serviceName: string) {
	return [
		["What should I expect at my first appointment?", `The provider will begin with a conversation about what you need, followed by a discussion of ${serviceName.toLowerCase()} options. Treatment often begins the same day.`],
		["Do I need a referral to book?", "No referral is required. Contact the practice directly to arrange your appointment."],
		["What are your hours?", "Hours are shared in the practice details above."],
		["What if I need to reschedule?", "Get in touch as early as you can using the contact details above."],
	] as const;
}

function formatPrice(price: number, currency: string, isPriceSharedByProvider = false) {
	if (isPriceSharedByProvider) return "Price shared by provider";
	return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(price);
}

function formatEventDate(date: Date, timezone: string) {
	return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeZone: timezone }).format(date);
}

function initials(name: string) {
	return name
		.split(" ")
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase())
		.join("");
}

function ActionButton({ bookingLink, onBook, children }: { bookingLink: string | null; onBook: () => void; children: ReactNode }) {
	if (bookingLink) {
		return <a href={bookingLink} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#193b35] px-6 py-3 text-sm font-bold text-white no-underline transition-transform hover:-translate-y-0.5 dark:bg-[#d9e879] dark:text-[#193b35]">{children}</a>;
	}

	return <button type="button" onClick={onBook} className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#193b35] px-6 py-3 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 dark:bg-[#d9e879] dark:text-[#193b35]">{children}</button>;
}

export function OsteopathPublicProfilePage({ username: usernameOverride }: { username?: string } = {}) {
	const { username: routeUsername } = useParams({ strict: false });
	const username = usernameOverride ?? routeUsername ?? "";
	const [copied, setCopied] = useState(false);
	const [bookingOpen, setBookingOpen] = useState(false);
	const { data, isLoading, error } = useQuery(publicProfileQueryOptions(username));

	if (isLoading) {
		return <main className="min-h-screen bg-[#f5f7ef] px-5 py-24 text-center text-sm text-[#4f6d63] dark:bg-[#10231d] dark:text-[#b9d0c5]">Loading profile...</main>;
	}

	if (error || !data) {
		return <ProfileNotFound />;
	}

	const { provider, locations, offerings, credentials, testimonials, socialLinks, stats, articles, events, pageContent } = data;
	const isOsteopathy = provider.serviceSlug === "osteopathy";
	const displayName = provider.placeName || provider.username;
	const primaryLocation = locations.find((location) => location.isPrimary) ?? locations[0];
	const location = primaryLocation
		? [primaryLocation.street, primaryLocation.city, primaryLocation.state, primaryLocation.country].filter(Boolean).join(", ")
		: [provider.street, provider.city, provider.state, provider.country].filter(Boolean).join(", ");
	const workingDays = provider.workingDays?.join(", ") || "Hours on request";
	const scheduleLine = provider.opensAt && provider.closesAt ? `${workingDays}: ${provider.opensAt} - ${provider.closesAt}` : workingDays;
	const mapsHref = primaryLocation?.googleMapLink || provider.googleMapLink || `https://maps.google.com/?q=${encodeURIComponent(location)}`;
	const { supportPhone, supportEmail } = resolvePublicBookingContact({
		providerSupportPhone: provider.supportPhone,
		primaryLocationSupportPhone: primaryLocation?.supportPhone,
		supportEmail: provider.supportEmail,
	});
	const hasBookingContact = Boolean(supportPhone || supportEmail);
	const canBookOnline = offerings.length > 0 && Boolean(provider.bookingLink || hasBookingContact);
	const approach =
		pageContent?.approach?.trim() ||
		provider.description?.trim() ||
		"Care is shaped around your history, movement, goals, and consent.";
	const faqs = pageContent
		? pageContent.faqs
			.map((faq) => ({ question: faq.question.trim(), answer: faq.answer.trim() }))
			.filter((faq) => faq.question && faq.answer)
		: (isOsteopathy ? osteopathyFallbackFaqs : genericFallbackFaqs(provider.serviceName)).map(([question, answer]) => ({ question, answer }));
	const publicStats = stats.filter((stat) => stat.value?.trim()).slice(0, 3);
	const shareRoleSuffix = isOsteopathy ? "Osteopath" : `${provider.serviceName} provider`;

	const share = async () => {
		const url = window.location.href;
		if (navigator.share) {
			try {
				await navigator.share({ title: `${displayName} - ${shareRoleSuffix}`, url });
			} catch {
				return;
			}
			return;
		}
		await navigator.clipboard.writeText(url);
		setCopied(true);
		window.setTimeout(() => setCopied(false), 2000);
	};

	return (
		<main className="min-h-screen overflow-hidden bg-[#f5f7ef] text-[#193b35] dark:bg-[#10231d] dark:text-[#eef3e8]">
			<div className="mx-auto max-w-7xl px-4 py-5 sm:px-8 sm:py-8">
				<header className="flex items-center justify-between gap-3 border-b border-[#193b35]/15 pb-5 dark:border-white/15">
					<Link to="/" className="flex min-w-0 items-center gap-3 no-underline">
						{provider.profilePhotoUrl ? <img src={provider.profilePhotoUrl} alt={`${displayName} avatar`} className="size-10 shrink-0 rounded-full object-cover" /> : <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#d9e879] text-lg font-black text-[#193b35]">{initials(displayName)}</span>}
						<span className="truncate text-sm font-bold uppercase tracking-[0.14em]">{provider.username}</span>
					</Link>
					<nav className="hidden items-center gap-6 text-sm font-semibold md:flex" aria-label="Profile navigation">
						{offerings.length ? <a href="#services" className="transition-colors hover:text-[#2f8068]">Care</a> : null}
						{offerings.length ? <a href="#about" className="transition-colors hover:text-[#2f8068]">Practice</a> : null}
						{credentials.length ? <a href="#credentials" className="transition-colors hover:text-[#2f8068]">Training</a> : null}
						{testimonials.some((testimonial) => testimonial.message) ? <a href="#testimonials" className="transition-colors hover:text-[#2f8068]">Reviews</a> : null}
						{locations.length > 1 ? <a href="#locations" className="transition-colors hover:text-[#2f8068]">Locations</a> : null}
						{articles.length || events.length ? <a href="#journal" className="transition-colors hover:text-[#2f8068]">Journal</a> : null}
					</nav>
					<div className="flex shrink-0 items-center gap-2">
						<Link to="/$service/about" params={{ service: provider.serviceSlug }} className="hidden text-sm font-bold text-[#2f8068] no-underline hover:underline sm:inline">About {provider.serviceName}</Link>
						<button type="button" onClick={share} className="min-h-10 rounded-full border border-[#193b35]/20 px-3 py-2 text-sm font-bold transition-colors hover:bg-white dark:border-white/20 dark:hover:bg-white/10">{copied ? "Copied" : "Share"}</button>
						<ThemeToggle />
					</div>
				</header>

				<section className="grid min-w-0 gap-8 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:py-16">
					<div className="min-w-0">
						<p className="mb-5 inline-flex rounded-full bg-[#d9e879] px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-[#193b35]">A practice for your next step</p>
						<h1 className="max-w-3xl break-words font-[Georgia,serif] text-6xl leading-[0.92] tracking-[-0.045em] sm:text-8xl">{displayName}<span className="text-[#2f8068]">, {isOsteopathy ? "osteopath" : provider.serviceName.toLowerCase()}.</span></h1>
						<p className="mt-7 max-w-xl text-lg leading-8 text-[#4f6d63] dark:text-[#b9d0c5]">{provider.description || (isOsteopathy ? `${displayName} offers thoughtful osteopathic care shaped around your body, your goals, and your day-to-day life.` : `${displayName} offers ${provider.serviceName.toLowerCase()} services shaped around your goals and your day-to-day life.`)}</p>
						<div className="mt-8 flex flex-wrap gap-3">
							{canBookOnline ? <ActionButton bookingLink={provider.bookingLink} onBook={() => setBookingOpen(true)}>Book an appointment</ActionButton> : null}
							{offerings.length ? <a href="#services" className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#193b35]/20 px-6 py-3 text-sm font-bold text-[#193b35] no-underline transition-colors hover:bg-white dark:border-white/20 dark:text-[#eef3e8] dark:hover:bg-white/10">Explore services</a> : null}
						</div>
						{!offerings.length ? <p className="mt-5 max-w-xl text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]" role="status">Online appointment requests are unavailable while this practice updates its offerings. {hasBookingContact ? "Please use the practice contact details below." : "Please check back soon."}</p> : null}
						{publicStats.length ? <div className={`mt-10 grid max-w-xl ${statGridColumns[publicStats.length]} border-y border-[#193b35]/15 py-5 dark:border-white/15`}>
							{publicStats.map((stat, index) => <Stat key={stat.id} value={stat.value!} label={stat.label} bordered={index > 0 && index < publicStats.length - 1} />)}
						</div> : null}
					</div>
					<div className="relative min-w-0 min-h-80 overflow-hidden rounded-[2rem] bg-[#2f8068] p-4 shadow-[18px_18px_0_#d9e879] dark:bg-[#245e50] sm:min-h-112">
						{provider.profilePhotoUrl ? <img src={provider.profilePhotoUrl} alt={`${displayName} profile`} className="h-full min-h-72 w-full rounded-[1.4rem] object-cover dark:opacity-90" /> : <div className="grid h-full min-h-72 place-items-center rounded-[1.4rem] bg-[#8dd2ba] font-[Georgia,serif] text-8xl text-[#193b35]">{initials(displayName)}</div>}
						<div className="absolute bottom-8 left-8 max-w-64 rounded-2xl bg-[#193b35] p-4 text-sm font-semibold leading-6 text-white shadow-xl">{provider.placeName || (isOsteopathy ? "Independent osteopathic practice" : `Independent ${provider.serviceName.toLowerCase()} practice`)}<span className="mt-1 block font-normal text-[#b9d0c5]">{[provider.city, provider.state].filter(Boolean).join(", ") || "Location available on request"}</span></div>
					</div>
				</section>

				<div className="grid gap-3 border-y border-[#193b35]/15 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[#4f6d63] dark:border-white/15 dark:text-[#b9d0c5] sm:grid-cols-3">
					<a href="#about" className="rounded-lg bg-[#b9d0c5] px-4 py-3 text-[#193b35] no-underline transition-transform hover:-translate-y-0.5">01 / Meet the practice <span className="float-right">↘</span></a>
					{offerings.length ? <a href="#services" className="rounded-lg bg-[#d9e879] px-4 py-3 text-[#193b35] no-underline transition-transform hover:-translate-y-0.5">02 / View care <span className="float-right">↘</span></a> : <a href="#faq" className="rounded-lg bg-[#d9e879] px-4 py-3 text-[#193b35] no-underline transition-transform hover:-translate-y-0.5">02 / Prepare to visit <span className="float-right">↘</span></a>}
					<a href="#contact" className="rounded-lg bg-[#8dd2ba] px-4 py-3 text-[#193b35] no-underline transition-transform hover:-translate-y-0.5">03 / Find the clinic <span className="float-right">↘</span></a>
				</div>

				{offerings.length ? <section id="services" className="scroll-mt-6 py-16 sm:py-24"><SectionIntro label={sectionLabels.services} title="A treatment menu with room for you." description="Start with the service that sounds closest to what you need. Your first visit is still a conversation, assessment, and shared plan." /><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{offerings.map((offering, index) => <article key={offering.id} className={`min-h-64 rounded-[1.5rem] p-6 text-[#193b35] ${serviceTones[index % serviceTones.length]}`}><p className="text-sm font-black">0{index + 1}</p><h3 className="mt-10 wrap-break-word text-2xl font-black">{offering.name}</h3>{offering.description ? <p className="mt-2 text-sm leading-6 text-[#193b35]/75">{offering.description}</p> : null}<div className="mt-6 flex items-end justify-between gap-3 border-t border-[#193b35]/20 pt-4"><span className="text-xs font-black uppercase tracking-[0.12em]">{offering.durationMinutes} min</span><span className="text-lg font-black">{formatPrice(offering.price, offering.currency, offering.isPriceSharedByProvider)}</span></div></article>)}</div></section> : null}
				<section id="about" className="scroll-mt-6 grid gap-8 border-t border-[#193b35]/15 py-16 dark:border-white/15 sm:py-24 lg:grid-cols-[0.7fr_1.3fr]">
					<div><p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">{sectionLabels.about}</p><h2 className="mt-4 max-w-md font-[Georgia,serif] text-5xl leading-none sm:text-6xl">{displayName} makes space for the whole picture.</h2></div>
					<div className="grid gap-x-10 gap-y-8 sm:grid-cols-2"><div className="border-t-4 border-[#d9e879] pt-4"><p className="text-sm font-black text-[#2f8068]">The approach</p><p className="mt-6 text-base leading-8 text-[#4f6d63] dark:text-[#b9d0c5]">{approach}</p></div><div className="border-t-4 border-[#8dd2ba] pt-4"><p className="text-sm font-black text-[#2f8068]">Experience</p><p className="mt-6 text-base leading-8 text-[#4f6d63] dark:text-[#b9d0c5]">{provider.yearsOfExperience ? `${provider.yearsOfExperience}+ years of practice` : "A thoughtful approach to your care"}. Direct booking is available through the practice.</p></div><div id="contact" className="border-t border-[#193b35]/20 pt-4 dark:border-white/15"><p className="text-sm font-black text-[#2f8068]">Office hours</p><p className="mt-4 text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">{scheduleLine}</p></div><div className="border-t border-[#193b35]/20 pt-4 dark:border-white/15"><p className="text-sm font-black text-[#2f8068]">Primary location</p><p className="mt-4 text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">{location || "Location available on request"}</p>{location ? <a href={mapsHref} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-[#2f8068] underline underline-offset-4">View on Google Maps ↗</a> : null}</div>{hasBookingContact ? <div className="border-t border-[#193b35]/20 pt-4 dark:border-white/15 sm:col-span-2"><p className="text-sm font-black text-[#2f8068]">Contact the practice</p><div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold">{supportPhone ? <a href={`tel:${supportPhone}`} className="text-[#2f8068] underline underline-offset-4">{supportPhone}</a> : null}{supportEmail ? <a href={`mailto:${supportEmail}`} className="text-[#2f8068] underline underline-offset-4">{supportEmail}</a> : null}</div></div> : null}{socialLinks.length ? <div className="border-t border-[#193b35]/20 pt-4 dark:border-white/15 sm:col-span-2"><p className="text-sm font-black text-[#2f8068]">Find us online</p><div className="mt-3 flex flex-wrap gap-3">{socialLinks.map((link) => <SocialLink key={`${link.platform}-${link.url}`} platform={link.platform} url={link.url} />)}</div></div> : null}</div>
				</section>

				{locations.length > 1 ? <section id="locations" className="scroll-mt-6 border-t border-[#193b35]/15 py-16 dark:border-white/15 sm:py-24"><SectionIntro label="The practice, in more than one place" title="Choose the room that works for your life." description="Appointments are available across the practice's active locations. Each one is ready to welcome you." /><div className="mt-10 grid gap-4 md:grid-cols-2">{locations.map((practiceLocation, index) => { const address = [practiceLocation.street, practiceLocation.city, practiceLocation.state, practiceLocation.postalCode, practiceLocation.country].filter(Boolean).join(", "); const href = practiceLocation.googleMapLink || `https://maps.google.com/?q=${encodeURIComponent(address)}`; return <article key={practiceLocation.id} className={`rounded-[1.5rem] p-6 text-[#193b35] ${index % 2 === 0 ? "bg-[#d9e879]" : "bg-[#b9d0c5]"}`}><div className="flex items-start justify-between gap-4"><p className="text-sm font-black uppercase tracking-[0.12em]">0{index + 1}</p>{practiceLocation.isPrimary ? <span className="rounded-full bg-[#193b35] px-3 py-1 text-xs font-bold text-[#d9e879]">Primary</span> : null}</div><h3 className="mt-10 text-2xl font-black">{practiceLocation.name}</h3><p className="mt-3 max-w-sm text-sm leading-7 text-[#193b35]/75">{address}</p><div className="mt-6 flex flex-wrap gap-4 border-t border-[#193b35]/20 pt-4 text-sm font-bold">{practiceLocation.supportPhone ? <a href={`tel:${practiceLocation.supportPhone}`} className="underline underline-offset-4">Call {practiceLocation.supportPhone}</a> : null}<a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Directions ↗</a></div></article>; })}</div></section> : null}

				{credentials.length ? <section id="credentials" className="scroll-mt-6 rounded-[2rem] bg-[#193b35] p-6 text-[#f5f7ef] sm:p-10 lg:p-14"><SectionIntro label={sectionLabels.credentials} title="Training you can ask about." light /><div className="mt-10 divide-y divide-[#8dd2ba]/30">{credentials.map((credential, index) => <article key={credential.id} className="grid gap-4 py-6 sm:grid-cols-[5rem_1fr_auto] sm:items-start"><p className="text-sm font-black text-[#d9e879]">0{index + 1}</p><div><h3 className="text-2xl font-black">{credential.title}</h3><p className="mt-1 text-sm text-[#b9d0c5]">{credential.issuerName}</p>{credential.description ? <p className="mt-4 max-w-xl text-sm leading-7 text-[#b9d0c5]">{credential.description}</p> : null}</div>{credential.evidenceUrl ? <a href={credential.evidenceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-bold text-[#d9e879] underline underline-offset-4">View certificate ↗</a> : null}</article>)}</div></section> : null}

				{testimonials.some((testimonial) => testimonial.message) ? <section id="testimonials" className="scroll-mt-6 py-16 sm:py-24"><SectionIntro label={sectionLabels.testimonials} title="What patients remember." /><div className="mt-10 grid gap-5 lg:grid-cols-2">{testimonials.filter((testimonial) => testimonial.message).map((testimonial, index) => <figure key={testimonial.id} className="border-t-4 border-[#d9e879] bg-[#edf3c9] p-7 text-[#193b35] dark:bg-[#2a4037] dark:text-[#eef3e8] sm:p-9"><div className="flex items-center gap-3"><div className="grid size-12 place-items-center rounded-full bg-[#8dd2ba] text-sm font-black text-[#193b35]">{initials(testimonial.patientName)}</div><div><p className="font-black">{testimonial.patientName}</p><p className="text-sm text-[#2f8068]">Patient voice 0{index + 1}</p></div></div><blockquote className="mt-7 font-[Georgia,serif] text-2xl leading-tight">“{testimonial.message}”</blockquote></figure>)}</div></section> : null}

				{articles.length || events.length ? <section id="journal" className="scroll-mt-6 border-t border-[#193b35]/15 py-16 dark:border-white/15 sm:py-24"><SectionIntro label="Notes and gatherings" title="Keep learning between visits." description="A small library of practice notes and upcoming ways to learn together." /><div className="mt-10 grid gap-10 lg:grid-cols-2">{articles.length ? <div><div className="flex items-end justify-between gap-4 border-b border-[#193b35]/20 pb-4 dark:border-white/15"><h3 className="text-2xl font-black">Articles</h3><Link to="/$service/articles" params={{ service: provider.username }} className="text-sm font-bold text-[#2f8068] underline underline-offset-4">View all {articles.length === 3 ? "articles" : ""}</Link></div><div className="divide-y divide-[#193b35]/15 dark:divide-white/15">				{articles.map((article) => <Link key={article.id} to="/articles/$articleId" params={{ articleId: article.id }} className="grid gap-4 py-5 no-underline sm:grid-cols-[5rem_1fr]">{article.coverImage ? <img src={article.coverImage} alt={`${article.title} cover`} className="h-20 w-20 rounded-2xl object-cover" /> : <div className="grid h-20 w-20 place-items-center rounded-2xl bg-[#d9e879] text-xs font-black uppercase tracking-[0.12em] text-[#193b35]">Note</div>}<div><h4 className="text-lg font-black leading-tight hover:underline">{article.title}</h4><p className="mt-2 text-sm leading-6 text-[#4f6d63] dark:text-[#b9d0c5]">{article.excerpt}</p><p className="mt-3 text-xs font-bold uppercase tracking-[0.12em] text-[#2f8068]">{article.readingTimeMinutes ? `${article.readingTimeMinutes} min read` : "Practice note"}</p></div></Link>)}</div></div> : null}{events.length ? <div><div className="flex items-end justify-between gap-4 border-b border-[#193b35]/20 pb-4 dark:border-white/15"><h3 className="text-2xl font-black">Events</h3><span className="text-sm font-bold text-[#2f8068]">{events.length} upcoming</span></div><div className="divide-y divide-[#193b35]/15 dark:divide-white/15">{events.map((event) => <article key={event.id} className="py-5"><div className="flex flex-wrap items-center gap-2 text-xs font-black uppercase tracking-[0.12em] text-[#2f8068]"><time dateTime={event.startsAt.toISOString()}>{formatEventDate(event.startsAt, event.timezone)}</time><span aria-hidden="true">·</span><span>{event.format}</span></div><h4 className="mt-3 text-lg font-black">{event.title}</h4><p className="mt-2 text-sm leading-6 text-[#4f6d63] dark:text-[#b9d0c5]">{event.description}</p><p className="mt-3 text-sm font-bold text-[#193b35] dark:text-[#eef3e8]">{event.venueName || (event.format === "virtual" ? "Online gathering" : "Venue shared after booking")} · {event.isFree ? "Free" : formatPrice(event.price ?? 0, event.currency || "INR")}</p></article>)}</div></div> : null}</div></section> : null}

				{faqs.length ? <section id="faq" className="scroll-mt-6 grid gap-8 border-t border-[#193b35]/15 py-16 dark:border-white/15 sm:py-24 lg:grid-cols-[0.7fr_1.3fr]"><div><p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">{sectionLabels.faq}</p><h2 className="mt-4 max-w-md font-[Georgia,serif] text-5xl leading-none sm:text-6xl">Good questions belong in the room.</h2></div><div className="divide-y divide-[#193b35]/20 dark:divide-white/15">{faqs.map((faq, index) => <details key={`${faq.question}-${index}`} className="group py-5"><summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-lg font-black">{faq.question}<span className="text-2xl font-normal text-[#2f8068] transition-transform group-open:rotate-45" aria-hidden="true">+</span></summary><p className="mt-3 max-w-2xl pr-10 text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">{faq.answer}</p></details>)}</div></section> : null}

				<footer className="flex flex-col justify-between gap-4 border-t border-[#193b35]/15 py-7 text-sm text-[#4f6d63] dark:border-white/15 dark:text-[#b9d0c5] sm:flex-row sm:items-center"><p>Carepath/{provider.username}</p><div className="flex flex-wrap gap-5 font-semibold"><Link to="/$service" params={{ service: provider.serviceSlug }} className="text-[#2f8068] no-underline hover:underline">{isOsteopathy ? "Find another osteopath" : `Find another ${provider.serviceName.toLowerCase()} provider`}</Link><Link to="/$service/about" params={{ service: provider.serviceSlug }} className="text-[#2f8068] no-underline hover:underline">Learn about {provider.serviceName}</Link></div></footer>
			</div>
			{!provider.bookingLink && hasBookingContact ? <PublicBookingDialog open={bookingOpen} onOpenChange={setBookingOpen} services={offerings} practitionerName={displayName} clinicName={provider.placeName || "the clinic"} providerUsername={provider.username} providerTimezone={provider.timezone} deliveryMode={provider.bookingDeliveryMode} verificationMode={provider.bookingVerificationMode} supportPhone={supportPhone} supportEmail={supportEmail} /> : null}
		</main>
	);
}

function ProfileNotFound() {
	return <main className="min-h-screen bg-[#f5f7ef] px-5 py-24 text-center text-[#193b35] dark:bg-[#10231d] dark:text-[#eef3e8]"><p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">Carepath</p><h1 className="mt-4 font-[Georgia,serif] text-5xl">Profile not found.</h1><p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">This address does not point to an active public profile.</p><Link to="/" className="mt-7 inline-flex min-h-12 items-center rounded-full bg-[#193b35] px-6 py-3 text-sm font-bold text-white no-underline dark:bg-[#d9e879] dark:text-[#193b35]">Back to directory</Link></main>;
}

function Stat({ value, label, bordered = false }: { value: string; label: string; bordered?: boolean }) {
	return <div className={bordered ? "border-x border-[#193b35]/15 text-center dark:border-white/15" : "text-center"}><div className="text-3xl font-black text-[#2f8068] sm:text-4xl">{value}</div><p className="mt-2 text-xs font-bold uppercase tracking-[0.08em] text-[#4f6d63] dark:text-[#b9d0c5]">{label}</p></div>;
}

function SocialLink({ platform, url }: { platform: "instagram" | "facebook" | "linkedin"; url: string }) {
	const icon = platform === "instagram" ? InstagramIcon : platform === "facebook" ? Facebook01Icon : Linkedin01Icon;
	const label = platform === "linkedin" ? "LinkedIn" : platform[0].toUpperCase() + platform.slice(1);
	const color = platform === "instagram" ? "text-[#e1306c]" : platform === "facebook" ? "text-[#1877f2]" : "text-[#0a66c2]";

	return <a href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className={`inline-flex size-11 items-center justify-center rounded-full border border-current ${color} transition-colors hover:bg-current hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current dark:hover:text-[#10231d]`}><HugeiconsIcon icon={icon} className="size-5" aria-hidden="true" /></a>;
}

function SectionIntro({ label, title, description, light = false }: { label: string; title: string; description?: string; light?: boolean }) {
	return <div className="max-w-3xl"><p className={`text-sm font-black uppercase tracking-[0.18em] ${light ? "text-[#d9e879]" : "text-[#2f8068]"}`}>{label}</p><h2 className={`mt-4 font-[Georgia,serif] text-5xl leading-none sm:text-6xl ${light ? "text-[#f5f7ef]" : ""}`}>{title}</h2>{description ? <p className={`mt-6 max-w-xl text-sm leading-7 ${light ? "text-[#b9d0c5]" : "text-[#4f6d63] dark:text-[#b9d0c5]"}`}>{description}</p> : null}</div>;
}
