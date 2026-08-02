import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { authClient } from "#/lib/auth-client";

export function SettingsPage() {
	const { data: session, isPending: sessionLoading } = authClient.useSession();
	const [isSigningOut, setIsSigningOut] = useState(false);

	async function signOut() {
		setIsSigningOut(true);
		await authClient.signOut();
		window.location.assign("/sign-in");
	}

	if (sessionLoading) {
		return <main className="space-y-4">Loading settings...</main>;
	}

	if (!session?.user) {
		return (
			<main className="space-y-3 rounded-2xl border border-border bg-card p-4">
				<h1 className="text-lg font-semibold">Sign in required</h1>
				<p className="text-sm text-muted-foreground">Please sign in to manage your profile and tabs.</p>
				<Link to="/sign-in" className="text-sm font-semibold underline">Sign in</Link>
			</main>
		);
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
						<Link to="/osteopathy/public-details" className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Public profile
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Edit the profile details and visibility patients see.</span>
						</Link>
						<Link to="/osteopathy/location" className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Location
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Manage the street address patients see.</span>
						</Link>
						<Link to="/osteopathy/credentials" className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Credentials & certifications
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Add qualifications and upload evidence.</span>
						</Link>
					</div>
				</section>

				<section className="mt-6 border-t border-border pt-4">
					<p className="text-sm font-semibold">Contents</p>
					<div className="mt-3 flex flex-col gap-2">
						<Link to="/osteopathy/articles" className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Articles
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Share educational content with patients.</span>
						</Link>
						<Link to="/osteopathy/events" className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Events
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Manage workshops and patient events.</span>
						</Link>
						<Link to="/osteopathy/testimonials" className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Client testimonials
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Collect and publish patient feedback.</span>
						</Link>
					</div>
				</section>

				<section className="mt-6 border-t border-border pt-4">
					<p className="text-sm font-semibold">Practice settings</p>
					<div className="mt-3 flex flex-col gap-2">
						<Link to="/osteopathy/offerings" className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Offerings
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Manage the services patients can view.</span>
						</Link>
						<Link to="/osteopathy/availability" className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Availability
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Set weekly hours and exceptions.</span>
						</Link>
						<Link to="/osteopathy/appointment-booking" className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Appointment booking
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Manage approval, booking links, and patient handoff.</span>
						</Link>
					</div>
				</section>

				<section className="mt-6 border-t border-border pt-4">
					<p className="text-sm font-semibold">System settings</p>
					<div className="mt-3 flex flex-col gap-2">
						<Link to="/osteopathy/appearance" className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Appearance
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Choose the app theme for this device.</span>
						</Link>
						<Link to="/osteopathy/notifications" className="rounded-lg border border-border px-3 py-3 text-sm font-semibold hover:bg-muted">
							Notifications
							<span className="mt-1 block text-xs font-normal text-muted-foreground">Manage updates about your practice.</span>
						</Link>
					</div>
				</section>

				<div className="mt-6 flex items-center justify-between gap-4 border-t border-border pt-4">
					<div>
						<p className="text-sm font-semibold">Account</p>
						<p className="text-sm text-muted-foreground">Sign out of this provider account.</p>
					</div>
					<Button type="button" variant="outline" onClick={() => void signOut()} disabled={isSigningOut}>
						{isSigningOut ? "Signing out..." : "Sign out"}
					</Button>
				</div>
			</section>
		</main>
	);
}
