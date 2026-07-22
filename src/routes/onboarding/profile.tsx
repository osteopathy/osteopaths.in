import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import {
	getMyOsteopathProfileFn,
	updateMyOsteopathProfileFn,
} from "#/features/osteopathy/provider-profile.functions";
import { authClient } from "#/lib/auth-client";

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const Route = createFileRoute("/onboarding/profile")({
	component: OnboardingProfilePage,
});

function OnboardingProfilePage() {
	const { data: session, isPending: sessionLoading } = authClient.useSession();
	const getProfile = useServerFn(getMyOsteopathProfileFn);
	const updateProfile = useServerFn(updateMyOsteopathProfileFn);
	const [notice, setNotice] = useState<string | null>(null);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const {
		data,
		isLoading,
		error,
		refetch,
	} = useQuery({
		queryKey: ["osteopaths", "my-profile"],
		queryFn: () => getProfile(),
		enabled: Boolean(session?.user),
	});

	const [form, setForm] = useState({
		username: "",
		placeName: "",
		description: "",
		street: "",
		city: "",
		state: "",
		postalCode: "",
		country: "",
		supportPhone: "",
		supportEmail: "",
		yearsOfExperience: "0",
		bookingLink: "",
		googleMapLink: "",
		timezone: "",
		opensAt: "09:00",
		closesAt: "17:00",
		workingDays: [] as string[],
	});

	const populated = useMemo(() => {
		if (!data?.provider) return null;
		return {
			username: data.provider.username,
			placeName: data.provider.placeName || "",
			description: data.provider.description || "",
			street: data.provider.street || "",
			city: data.provider.city || "",
			state: data.provider.state || "",
			postalCode: data.provider.postalCode || "",
			country: data.provider.country || "",
			supportPhone: data.provider.supportPhone || "",
			supportEmail: data.provider.supportEmail || "",
			yearsOfExperience: String(data.provider.yearsOfExperience ?? 0),
			bookingLink: data.provider.bookingLink || "",
			googleMapLink: data.provider.googleMapLink || "",
			timezone: data.provider.timezone || "",
			opensAt: data.provider.opensAt || "09:00",
			closesAt: data.provider.closesAt || "17:00",
			workingDays: data.provider.workingDays || [],
		};
	}, [data?.provider]);

	if (populated && form.username === "") {
		setForm(populated);
	}

	const mutation = useMutation({
		mutationFn: async () => {
			setNotice(null);
			setErrorMessage(null);
			const result = await updateProfile({
				data: {
					...form,
					yearsOfExperience: Number(form.yearsOfExperience || "0"),
				},
			});
			return result;
		},
		onSuccess: async () => {
			setNotice("Profile updated successfully.");
			await refetch();
		},
		onError: (err) => {
			setErrorMessage(err instanceof Error ? err.message : "Unable to update profile.");
		},
	});

	if (sessionLoading) {
		return (
			<main className="page-wrap px-4 pb-12 pt-10">
				<p className="text-sm text-muted-foreground">Loading...</p>
			</main>
		);
	}

	if (!session?.user) {
		return (
			<main className="page-wrap px-4 pb-12 pt-10">
				<section className="island-shell mx-auto max-w-3xl rounded-2xl p-6 sm:p-8">
					<p className="island-kicker mb-2">My Profile</p>
					<h1 className="mt-0 text-2xl font-semibold text-foreground sm:text-3xl">Sign in required</h1>
					<p className="text-sm text-muted-foreground">Please sign in to manage your profile.</p>
					<Link to="/sign-in" className="mt-4 inline-block text-sm font-semibold text-foreground underline">Sign in</Link>
				</section>
			</main>
		);
	}

	return (
		<main className="page-wrap px-4 pb-12 pt-10">
			<section className="island-shell mx-auto max-w-4xl rounded-2xl p-6 sm:p-8">
				<p className="island-kicker mb-2">My Osteopath Profile</p>
				<h1 className="mt-0 text-2xl font-semibold text-foreground sm:text-3xl">Manage your profile sections</h1>
				<p className="text-sm text-muted-foreground">
					Update your public profile details. Service sections from onboarding are shown below.
				</p>

				<div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
					<Link to="/onboarding/status" className="font-semibold text-foreground underline">Onboarding status</Link>
					{data?.provider?.username ? (
						<Link to="/$username" params={{ username: data.provider.username }} className="font-semibold text-foreground underline">View public profile</Link>
					) : null}
				</div>

				{isLoading ? <p className="mt-4 text-sm text-muted-foreground">Loading profile...</p> : null}
				{error ? (
					<p className="mt-4 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
						{error instanceof Error ? error.message : "Unable to load profile."}
					</p>
				) : null}
				{notice ? (
					<p className="mt-4 rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-700">{notice}</p>
				) : null}
				{errorMessage ? (
					<p className="mt-4 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p>
				) : null}

				{data?.provider ? (
					<form
						className="mt-6 grid gap-4"
						onSubmit={(event) => {
							event.preventDefault();
							void mutation.mutateAsync();
						}}
					>
						<div className="grid gap-3 sm:grid-cols-2">
							<input className="w-full rounded-xl border border-border bg-white px-3 py-2" placeholder="Username" value={form.username} onChange={(event) => setForm((prev) => ({ ...prev, username: event.target.value }))} />
							<input className="w-full rounded-xl border border-border bg-white px-3 py-2" placeholder="Clinic name" value={form.placeName} onChange={(event) => setForm((prev) => ({ ...prev, placeName: event.target.value }))} />
						</div>
						<textarea className="w-full rounded-xl border border-border bg-white px-3 py-2" placeholder="Profile description" value={form.description} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} />
						<div className="grid gap-3 sm:grid-cols-2">
							<input className="w-full rounded-xl border border-border bg-white px-3 py-2" placeholder="Street" value={form.street} onChange={(event) => setForm((prev) => ({ ...prev, street: event.target.value }))} />
							<input className="w-full rounded-xl border border-border bg-white px-3 py-2" placeholder="City" value={form.city} onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))} />
							<input className="w-full rounded-xl border border-border bg-white px-3 py-2" placeholder="State" value={form.state} onChange={(event) => setForm((prev) => ({ ...prev, state: event.target.value }))} />
							<input className="w-full rounded-xl border border-border bg-white px-3 py-2" placeholder="Postal code" value={form.postalCode} onChange={(event) => setForm((prev) => ({ ...prev, postalCode: event.target.value }))} />
							<input className="w-full rounded-xl border border-border bg-white px-3 py-2" placeholder="Country" value={form.country} onChange={(event) => setForm((prev) => ({ ...prev, country: event.target.value }))} />
							<input className="w-full rounded-xl border border-border bg-white px-3 py-2" placeholder="Years of experience" type="number" value={form.yearsOfExperience} onChange={(event) => setForm((prev) => ({ ...prev, yearsOfExperience: event.target.value }))} />
							<input className="w-full rounded-xl border border-border bg-white px-3 py-2" placeholder="Support phone" value={form.supportPhone} onChange={(event) => setForm((prev) => ({ ...prev, supportPhone: event.target.value }))} />
							<input className="w-full rounded-xl border border-border bg-white px-3 py-2" placeholder="Support email" value={form.supportEmail} onChange={(event) => setForm((prev) => ({ ...prev, supportEmail: event.target.value }))} />
							<input className="w-full rounded-xl border border-border bg-white px-3 py-2" placeholder="Timezone" value={form.timezone} onChange={(event) => setForm((prev) => ({ ...prev, timezone: event.target.value }))} />
							<input className="w-full rounded-xl border border-border bg-white px-3 py-2" placeholder="Opens at" value={form.opensAt} onChange={(event) => setForm((prev) => ({ ...prev, opensAt: event.target.value }))} />
							<input className="w-full rounded-xl border border-border bg-white px-3 py-2" placeholder="Closes at" value={form.closesAt} onChange={(event) => setForm((prev) => ({ ...prev, closesAt: event.target.value }))} />
							<input className="w-full rounded-xl border border-border bg-white px-3 py-2" placeholder="Booking link" value={form.bookingLink} onChange={(event) => setForm((prev) => ({ ...prev, bookingLink: event.target.value }))} />
							<input className="w-full rounded-xl border border-border bg-white px-3 py-2" placeholder="Google Map link" value={form.googleMapLink} onChange={(event) => setForm((prev) => ({ ...prev, googleMapLink: event.target.value }))} />
						</div>
						<div className="rounded-xl border border-border bg-white p-3">
							<p className="m-0 text-sm font-semibold text-foreground">Working days</p>
							<div className="mt-2 flex flex-wrap gap-2">
								{WEEK_DAYS.map((day) => {
									const active = form.workingDays.includes(day);
									return (
										<button
											type="button"
											key={day}
											onClick={() => {
												setForm((prev) => ({
													...prev,
													workingDays: active
														? prev.workingDays.filter((item) => item !== day)
														: [...prev.workingDays, day],
												}));
											}}
											className={`rounded-full border px-3 py-1 text-xs ${active ? "border-foreground bg-foreground text-background" : "border-border bg-background text-foreground"}`}
										>
											{day}
										</button>
									);
								})}
							</div>
						</div>

						<button type="submit" disabled={mutation.isPending} className="w-fit rounded-xl bg-foreground px-4 py-2 text-sm font-semibold text-background">
							{mutation.isPending ? "Saving..." : "Save profile"}
						</button>
					</form>
				) : null}

				{data ? (
					<section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
						<div className="rounded-xl border border-border bg-white p-4">
							<p className="m-0 text-xs text-muted-foreground">Offerings</p>
							<p className="mt-1 text-2xl font-semibold text-foreground">{data.offerings.length}</p>
						</div>
						<div className="rounded-xl border border-border bg-white p-4">
							<p className="m-0 text-xs text-muted-foreground">Credentials</p>
							<p className="mt-1 text-2xl font-semibold text-foreground">{data.credentials.length}</p>
						</div>
						<div className="rounded-xl border border-border bg-white p-4">
							<p className="m-0 text-xs text-muted-foreground">Testimonials</p>
							<p className="mt-1 text-2xl font-semibold text-foreground">{data.testimonials.length}</p>
						</div>
						<div className="rounded-xl border border-border bg-white p-4">
							<p className="m-0 text-xs text-muted-foreground">Social links</p>
							<p className="mt-1 text-2xl font-semibold text-foreground">{data.socialLinks.length}</p>
						</div>
					</section>
				) : null}
			</section>
		</main>
	);
}
