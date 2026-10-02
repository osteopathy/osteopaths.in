import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useState } from "react";
import { ServiceSwitcher } from "#/components/provider-app/service-switcher";
import { Button } from "#/components/ui/button";
import { authClient } from "#/lib/auth-client";
import { FeedbackFormAction } from "./feedback-form";
import { useProviderServiceParam } from "../use-provider-service-param";

// The Activity log is hidden until it lists real booking requests and changes; flip this to show it.
const ACTIVITY_LOG_ENABLED = false;

const rowClass = "rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted";
const rowHintClass = "mt-1 block text-xs font-normal text-muted-foreground";

function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
	return (
		<section className="mt-6 border-t border-border pt-4">
			<p className="text-sm font-semibold">{title}</p>
			<div className="mt-3 flex flex-col gap-2">{children}</div>
		</section>
	);
}

type SettingsRouteTo =
	| "/$service/public-details"
	| "/$service/location"
	| "/$service/credentials"
	| "/$service/testimonials"
	| "/$service/page-content"
	| "/$service/articles"
	| "/$service/events"
	| "/$service/offerings"
	| "/$service/availability"
	| "/$service/appointment-booking"
	| "/$service/payments"
	| "/$service/analytics"
	| "/$service/notifications"
	| "/$service/appearance"
	| "/$service/phone-number"
	| "/$service/sponsorship";

function SettingsLink({ to, service, title, hint }: { to: SettingsRouteTo; service: string; title: string; hint: string }) {
	return (
		<Link to={to} params={{ service }} className={rowClass}>
			{title}
			<span className={rowHintClass}>{hint}</span>
		</Link>
	);
}

export function SettingsPage() {
	const service = useProviderServiceParam();
	const { data: session } = authClient.useSession();
	const [isSigningOut, setIsSigningOut] = useState(false);

	async function signOut() {
		setIsSigningOut(true);
		await authClient.signOut();
		window.location.assign("/sign-in");
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<ServiceSwitcher service={service} userId={session?.user?.id ?? null} />
				<p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Settings</p>
				<h1 className="mt-1 text-xl font-semibold">Your profile and practice</h1>
				<p className="mt-1 text-sm text-muted-foreground">Everything here applies to the Service shown above, except Account Settings.</p>

				<SettingsSection title="Profile">
					<SettingsLink to="/$service/public-details" service={service} title="Public profile" hint="Edit the profile details, online links and visibility patients see." />
					<SettingsLink to="/$service/location" service={service} title="Locations" hint="Manage your appointment address or Practice locations." />
					<SettingsLink to="/$service/credentials" service={service} title="Credentials & certifications" hint="Add qualifications and upload evidence." />
					<SettingsLink to="/$service/testimonials" service={service} title="Client testimonials" hint="Add written and video testimonials for your public profile." />
				</SettingsSection>

				<SettingsSection title="Contents">
					<SettingsLink to="/$service/page-content" service={service} title="Page content" hint="Edit the About, Approach, and FAQ sections on your public profile." />
					<SettingsLink to="/$service/articles" service={service} title="Articles" hint="Share educational content with patients." />
					<SettingsLink to="/$service/events" service={service} title="Events" hint="Manage workshops and patient events." />
				</SettingsSection>

				<SettingsSection title="Practice settings">
					<SettingsLink to="/$service/offerings" service={service} title="Offerings" hint="Manage what patients can book." />
					<SettingsLink to="/$service/availability" service={service} title="Availability" hint="Set weekly hours and date-specific Schedule windows." />
					<SettingsLink to="/$service/appointment-booking" service={service} title="Appointment booking" hint="Manage approval and patient handoff." />
					<Link id="payment-settings" to="/$service/payments" params={{ service }} className={rowClass}>
						Payments
						<span className={rowHintClass}>Configure how payment handling works for your bookings.</span>
					</Link>
				</SettingsSection>

				<SettingsSection title="Insights">
					<SettingsLink to="/$service/analytics" service={service} title="Analytics" hint="Review Appointment bookings, new Clients, and Completed Appointments." />
					{ACTIVITY_LOG_ENABLED ? (
						<SettingsLink to="/$service/notifications" service={service} title="Activity log" hint="Booking requests and changes to your Appointments." />
					) : null}
				</SettingsSection>

				<SettingsSection title="System Settings">
					<SettingsLink to="/$service/appearance" service={service} title="Theme" hint="Choose the app theme for this device." />
				</SettingsSection>

				<SettingsSection title="Account Settings">
					<SettingsLink to="/$service/phone-number" service={service} title="Phone number" hint="Verify a phone number to sign in with OTP." />
					<SettingsLink to="/$service/sponsorship" service={service} title="Sponsor the platform" hint="Make a one-time contribution of any amount." />
					<FeedbackFormAction />
					<div className="flex items-center justify-between gap-4 rounded-lg border border-border px-3 py-3">
						<div>
							<p className="text-sm font-semibold">Sign out</p>
							<p className="text-xs text-muted-foreground">Sign out of this provider account.</p>
						</div>
						<Button type="button" variant="outline" onClick={() => void signOut()} disabled={isSigningOut}>
							{isSigningOut ? "Signing out..." : "Sign out"}
						</Button>
					</div>
				</SettingsSection>
			</section>
		</main>
	);
}
