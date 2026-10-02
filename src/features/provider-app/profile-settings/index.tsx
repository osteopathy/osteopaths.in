import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { authClient } from "#/lib/auth-client";
import { FeedbackFormAction } from "./feedback-form";
import { useProviderServiceParam } from "../use-provider-service-param";

// The Activity log is hidden until it lists real booking requests and changes; flip this to show it.
const ACTIVITY_LOG_ENABLED = false;

export function SettingsPage() {
	const service = useProviderServiceParam();
	const [isSigningOut, setIsSigningOut] = useState(false);

	async function signOut() {
		setIsSigningOut(true);
		await authClient.signOut();
		window.location.assign("/sign-in");
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Profile & Settings</p>
				<h1 className="mt-1 text-xl font-semibold">Manage your provider account</h1>
				<p className="mt-1 text-sm text-muted-foreground">Update your profile and account preferences.</p>

				<section className="mt-6 border-t border-border pt-4">
					<p className="text-sm font-semibold">Profile</p>
					<div className="mt-3 flex flex-col gap-2">
						<Link to="/$service/public-details" params={{ service }} className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Public profile
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Edit the profile details and visibility patients see.</span>
						</Link>
						<Link to="/$service/location" params={{ service }} className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Locations
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Manage your appointment address or Practice locations.</span>
						</Link>
						<Link to="/$service/credentials" params={{ service }} className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Credentials & certifications
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Add qualifications and upload evidence.</span>
						</Link>
					</div>
				</section>

				<section className="mt-6 border-t border-border pt-4">
					<p className="text-sm font-semibold">Contents</p>
					<div className="mt-3 flex flex-col gap-2">
						<Link to="/$service/page-content" params={{ service }} className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Page content
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Edit the About, Approach, and FAQ sections on your public profile.</span>
						</Link>
						<Link to="/$service/articles" params={{ service }} className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Articles
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Share educational content with patients.</span>
						</Link>
						<Link to="/$service/events" params={{ service }} className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Events
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Manage workshops and patient events.</span>
						</Link>
						<Link to="/$service/testimonials" params={{ service }} className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Client testimonials
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Collect and publish patient feedback.</span>
						</Link>
					</div>
				</section>

				<section className="mt-6 border-t border-border pt-4">
					<p className="text-sm font-semibold">Practice settings</p>
					<div className="mt-3 flex flex-col gap-2">
						<Link to="/$service/offerings" params={{ service }} className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Offerings
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Manage the services patients can view.</span>
						</Link>
						<Link to="/$service/availability" params={{ service }} className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Availability
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Set weekly hours and date-specific Schedule windows.</span>
						</Link>
						<Link to="/$service/appointment-booking" params={{ service }} className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Appointment booking
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Manage approval, booking links, and patient handoff.</span>
						</Link>
						<Link id="payment-settings" to="/$service/payments" params={{ service }} className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Payments
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Configure how payment handling works for your bookings.</span>
						</Link>
					</div>
				</section>

				<section className="mt-6 border-t border-border pt-4">
					<p className="text-sm font-semibold">Device & account</p>
					<div className="mt-3 flex flex-col gap-2">
						<Link to="/$service/appearance" params={{ service }} className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							System Settings
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Choose the app theme for this device.</span>
						</Link>
						<Link to="/$service/phone-number" params={{ service }} className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Phone number
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Verify a phone number to sign in with OTP.</span>
						</Link>
					</div>
				</section>

				<section className="mt-6 border-t border-border pt-4">
					<p className="text-sm font-semibold">Insights</p>
					<div className="mt-3 flex flex-col gap-2">
						<Link to="/$service/analytics" params={{ service }} className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Analytics
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Review Appointment bookings, new Clients, and Completed Appointments.</span>
						</Link>
							{ACTIVITY_LOG_ENABLED ? (
								<Link to="/$service/notifications" params={{ service }} className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
									Activity log
									<span className="mt-1 block text-xs font-normal text-muted-foreground">Booking requests and changes to your Appointments.</span>
								</Link>
							) : null}
					</div>
				</section>

				<section className="mt-6 border-t border-border pt-4">
					<p className="text-sm font-semibold">Support</p>
					<div className="mt-3 flex flex-col gap-2">
						<Link to="/$service/sponsorship" params={{ service }} className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Sponsor the platform
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Make a one-time contribution of any amount.</span>
						</Link>
					</div>
				</section>

				<div className="border-t mt-6 border-border pt-4 gap-y-4">
					<FeedbackFormAction />
				</div>
				<div className="border-t mt-6 border-border pt-4 gap-y-4">
					<div className="flex items-center justify-between gap-4">
					<div>
						<p className="text-sm font-semibold">Account</p>
						<p className="text-sm text-muted-foreground">Sign out of this provider account.</p>
					</div>
					<Button type="button" variant="outline" onClick={() => void signOut()} disabled={isSigningOut}>
						{isSigningOut ? "Signing out..." : "Sign out"}
					</Button>
					</div>
				</div>
			</section>
		</main>
	);
}
