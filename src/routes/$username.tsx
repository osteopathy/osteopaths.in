import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { getOsteopathProfileByUsernameFn } from "#/features/osteopathy/directory.functions";
import { PublicBookingDialog } from "#/features/osteopathy/public-booking-dialog";
import type { OsteopathProfileResponse } from "#/features/osteopathy/types";

export const Route = createFileRoute("/$username")({
	component: ProviderProfilePage,
});

const serviceIcons = ["Search", "Hands", "Mind", "Motion", "Bone", "Leaf"];

function formatPrice(price: number, currency: string) {
	return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(price);
}

function initials(name: string) {
	return name
		.split(" ")
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase())
		.join("");
}

function ProviderProfilePage() {
	const { username } = Route.useParams();
	const getProfile = useServerFn(getOsteopathProfileByUsernameFn);
	const [copied, setCopied] = useState(false);
	const [bookingOpen, setBookingOpen] = useState(false);
	const { data, isLoading, error } = useQuery<OsteopathProfileResponse>({
		queryKey: ["osteopaths", "profile", username],
		queryFn: () => getProfile({ data: { username } }),
		retry: false,
	});

	if (isLoading) {
		return <main className="mx-auto max-w-5xl px-6 py-24 text-sm text-muted-foreground">Loading page...</main>;
	}

	if (error || !data) {
		return <ProfileNotFound />;
	}

	const { provider, offerings, credentials, testimonials } = data;
	const displayName = provider.placeName || provider.username;
	const location = [provider.street, provider.city, provider.state, provider.country].filter(Boolean).join(", ");
	const workingDays = provider.workingDays?.join(", ") || "Hours on request";
	const scheduleLine = provider.opensAt && provider.closesAt
		? `${workingDays}: ${provider.opensAt} - ${provider.closesAt}`
		: workingDays;
	const mapsHref = provider.googleMapLink || `https://maps.google.com/?q=${encodeURIComponent(location)}`;

	const share = async () => {
		const url = window.location.href;
		if (navigator.share) {
			try {
				await navigator.share({ title: `${displayName} - Osteopath`, url });
			} catch {
				// Native share cancellation is not an error.
			}
			return;
		}
		await navigator.clipboard.writeText(url);
		setCopied(true);
		window.setTimeout(() => setCopied(false), 2000);
	};

	return (
		<div className="min-h-screen bg-background text-foreground">
			<div className="sticky top-0 z-20 border-b border-border bg-background/85 shadow-sm backdrop-blur-md">
				<div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-6 py-3">
					<div className="flex min-w-0 items-center gap-3">
						<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">{initials(displayName)}</div>
						<span className="truncate text-sm text-muted-foreground"><span className="hidden sm:inline">osteopaths.in/</span><span className="text-foreground">{provider.username}</span></span>
					</div>
					<nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 md:flex">
						{offerings.length ? <a href="#services" className="text-sm text-foreground/70 transition hover:text-foreground">Services</a> : null}
						<a href="#about" className="text-sm text-foreground/70 transition hover:text-foreground">About</a>
						{credentials.length ? <a href="#credentials" className="text-sm text-foreground/70 transition hover:text-foreground">Credentials</a> : null}
						{testimonials.length ? <a href="#testimonials" className="text-sm text-foreground/70 transition hover:text-foreground">Reviews</a> : null}
						<a href="#faq" className="text-sm text-foreground/70 transition hover:text-foreground">FAQs</a>
					</nav>
					<div className="flex shrink-0 items-center gap-2">
						<button type="button" onClick={share} aria-label="Share profile" className="rounded-full border border-border bg-card px-3 py-2 text-sm font-medium transition hover:bg-muted">{copied ? "Link copied" : "Share"}</button>
						{provider.bookingLink ? <a href={provider.bookingLink} target="_blank" rel="noopener noreferrer" className="rounded-full bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 sm:px-4">Book appointment</a> : provider.supportPhone ? <button type="button" onClick={() => setBookingOpen(true)} className="rounded-full bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 sm:px-4">Book appointment</button> : null}
					</div>
				</div>
			</div>

			<main className="mx-auto max-w-5xl px-6 pb-24">
				<header className="flex flex-col items-center gap-7 py-24 text-center sm:py-28">
					<div className="flex size-32 items-center justify-center rounded-full bg-primary text-4xl font-semibold text-primary-foreground ring-8 ring-primary/10 shadow-lg">{initials(displayName)}</div>
					<div className="space-y-4">
						{provider.placeName ? <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">{provider.placeName}</p> : null}
						<h1 className="text-balance text-5xl font-semibold leading-tight sm:text-7xl">{displayName}</h1>
					</div>
					{provider.description ? <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">{provider.description}</p> : null}
					<div className="flex flex-col items-center gap-3 sm:flex-row">
						{provider.bookingLink ? <a href={provider.bookingLink} target="_blank" rel="noopener noreferrer" className="rounded-full bg-primary px-8 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 hover:shadow-lg">Book your first appointment</a> : provider.supportPhone ? <button type="button" onClick={() => setBookingOpen(true)} className="rounded-full bg-primary px-8 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 hover:shadow-lg">Book your first appointment</button> : null}
						{offerings.length ? <a href="#services" className="rounded-full border border-border px-8 py-3 text-sm font-semibold transition hover:bg-muted">View services</a> : null}
					</div>
					<div className="mt-8 grid w-full max-w-lg grid-cols-3 gap-4">
						<Stat value={provider.yearsOfExperience ? `${provider.yearsOfExperience}+` : "-"} label="Years experience" />
						<Stat value={provider.rating ? provider.rating.toFixed(1) : "-"} label="Patient rating" bordered />
						<Stat value={String(testimonials.length)} label="Testimonials" />
					</div>
				</header>

				{offerings.length ? <section id="services" className="scroll-mt-20 py-16"><SectionHeading eyebrow="Our services" title="Treatments tailored to you" /><div className="grid gap-6 md:grid-cols-2">{offerings.map((offering, index) => <article key={offering.id} className="group rounded-2xl border border-border bg-card p-8 shadow-sm transition hover:-translate-y-1 hover:border-primary/20 hover:shadow-md"><div className="mb-6 inline-flex size-14 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">{serviceIcons[index % serviceIcons.length]}</div><h3 className="text-xl font-semibold">{offering.name}</h3>{offering.description ? <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{offering.description}</p> : null}<div className="mt-6 border-t border-border/60 pt-6"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{offering.durationMinutes} minutes</p><p className="mt-2 text-2xl font-bold text-primary">{formatPrice(offering.price, offering.currency)}</p></div></article>)}</div></section> : null}

				<section id="about" className="scroll-mt-20 py-20"><div className="grid items-start gap-16 lg:grid-cols-2"><div><SectionHeading eyebrow={`About ${displayName}`} title="Personalized, hands-on care" align="left" />{provider.description ? <p className="mb-8 text-base leading-relaxed text-foreground/80">{provider.description}</p> : null}<ul className="space-y-4"><li className="flex items-start gap-4"><Check /><span><strong>Experienced care</strong><span className="mt-1 block text-sm text-muted-foreground">{provider.yearsOfExperience ? `${provider.yearsOfExperience}+ years of practice` : "A thoughtful approach to your care"}</span></span></li><li className="flex items-start gap-4"><Check /><span><strong>Direct booking</strong><span className="mt-1 block text-sm text-muted-foreground">Get in touch directly to find a time that works for you.</span></span></li></ul></div><div className="space-y-5"><InfoPanel title="Office hours"><p className="text-sm leading-relaxed">{scheduleLine}</p></InfoPanel><InfoPanel title="Location"><p className="mb-4 text-sm leading-relaxed">{location || "Location available on request"}</p>{location ? <a href={mapsHref} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-primary hover:underline">View on Google Maps</a> : null}</InfoPanel><InfoPanel title="Contact"><div className="space-y-3 text-sm">{provider.supportPhone ? <a href={`tel:${provider.supportPhone}`} className="block font-semibold text-primary hover:underline">{provider.supportPhone}</a> : null}{provider.supportEmail ? <a href={`mailto:${provider.supportEmail}`} className="block font-semibold text-primary hover:underline">{provider.supportEmail}</a> : null}</div></InfoPanel></div></div></section>

				{credentials.length ? <section id="credentials" className="scroll-mt-20 py-20"><SectionHeading eyebrow="Credentials" title="Certifications and achievements" /><div className="grid gap-6 md:grid-cols-2">{credentials.map((credential) => <article key={credential.id} className="rounded-2xl border border-border bg-card p-8 shadow-sm"><div className="flex items-start gap-3"><div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">✓</div><div><h3 className="font-semibold">{credential.title}</h3><p className="text-sm text-muted-foreground">{credential.issuerName}</p></div></div>{credential.description ? <p className="mt-5 text-sm leading-relaxed text-foreground/80">{credential.description}</p> : null}{credential.evidenceUrl ? <a href={credential.evidenceUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block text-sm font-semibold text-primary hover:underline">View certificate</a> : null}</article>)}</div></section> : null}

				{testimonials.length ? <section id="testimonials" className="scroll-mt-20 py-20"><SectionHeading eyebrow="Testimonials" title="What patients say" /><div className="grid gap-6 md:grid-cols-2">{testimonials.filter((testimonial) => testimonial.message).map((testimonial) => <figure key={testimonial.id} className="rounded-2xl border border-border bg-card p-8 shadow-sm"><div className="mb-5 flex items-center gap-3"><div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">{initials(testimonial.patientName)}</div><div><p className="font-semibold">{testimonial.patientName}</p><div className="mt-1 text-primary" aria-label="5 out of 5 stars">★★★★★</div></div></div><blockquote className="text-base leading-relaxed text-foreground/90">“{testimonial.message}”</blockquote></figure>)}</div></section> : null}

				<section id="faq" className="scroll-mt-20 py-20"><SectionHeading eyebrow="FAQ" title="Frequently asked questions" /><div className="mx-auto max-w-2xl divide-y divide-border">{["What should I expect at my first appointment?", "Do I need a referral to book?", "What should I wear?", "What are your hours?", "What if I need to reschedule?"].map((question) => <details key={question} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold transition hover:text-primary">{question}<span className="text-xl text-muted-foreground transition group-open:rotate-45">+</span></summary><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{question === "What are your hours?" ? `Current hours are ${scheduleLine}.` : question === "Do I need a referral to book?" ? "No referral is required. Contact the practice directly to arrange your appointment." : question === "What should I wear?" ? "Loose, comfortable clothing that lets you move freely is best." : question === "What if I need to reschedule?" ? "Get in touch as early as you can using the contact details above." : "Your osteopath will begin with a conversation about your health history, followed by a hands-on assessment. Treatment often begins the same day."}</p></details>)}</div></section>
			</main>

			<footer className="border-t border-border bg-secondary/40 px-6 py-16"><div className="mx-auto flex max-w-5xl flex-col gap-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between"><p>osteopaths.in/{provider.username}</p><p>Bookings are confirmed directly by the clinic.</p></div></footer>
			{!provider.bookingLink && provider.supportPhone ? <PublicBookingDialog open={bookingOpen} onOpenChange={setBookingOpen} services={offerings} practitionerName={displayName} clinicName={provider.placeName || "the clinic"} contactPhone={provider.supportPhone} /> : null}
		</div>
	);
}

function ProfileNotFound() {
	return (
		<main className="mx-auto max-w-5xl px-6 py-24">
			<h1 className="text-2xl font-semibold">Page not found</h1>
			<p className="mt-2 text-sm text-muted-foreground">This address does not point to an osteopath profile.</p>
			<Link to="/" className="mt-4 inline-block text-sm font-semibold underline underline-offset-4">Back to directory</Link>
		</main>
	);
}

function Stat({ value, label, bordered = false }: { value: string; label: string; bordered?: boolean }) {
	return <div className={bordered ? "border-x border-border/60 text-center" : "text-center"}><div className="text-4xl font-bold text-primary">{value}</div><p className="mt-2 text-xs font-medium text-muted-foreground">{label}</p></div>;
}

function SectionHeading({ eyebrow, title, align = "center" }: { eyebrow: string; title: string; align?: "center" | "left" }) {
	return <div className={align === "center" ? "mb-16 text-center" : "mb-8"}><p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{eyebrow}</p><h2 className="text-balance text-4xl font-semibold sm:text-5xl">{title}</h2></div>;
}

function Check() {
	return <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm text-primary">✓</span>;
}

function InfoPanel({ title, children }: { title: string; children: React.ReactNode }) {
	return <div className="rounded-2xl border border-border bg-card p-8 shadow-sm"><h3 className="mb-4 text-xl font-semibold">{title}</h3>{children}</div>;
}
