import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { UploadThingUpload } from "#/components/file/UploadThingUpload";
import { authClient } from "#/lib/auth-client";
import {
	getMyOsteopathProfileFn,
	updateMyOsteopathProfileFn,
} from "#/features/osteopathy/provider-profile.functions";

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const Route = createFileRoute("/app/public-details")({
	component: PublicDetailsPage,
});

function PublicDetailsPage() {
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
		queryKey: ["osteopaths", "my-profile", "public-details"],
		queryFn: () => getProfile(),
		enabled: Boolean(session?.user),
	});

	const [form, setForm] = useState({
		username: "",
		placeName: "",
		description: "",
		profilePhotoUrl: "",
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

	useEffect(() => {
		if (!data?.provider) return;
		setForm({
			username: data.provider.username || "",
			placeName: data.provider.placeName || "",
			description: data.provider.description || "",
			profilePhotoUrl: data.provider.profilePhotoUrl || "",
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
		});
	}, [data?.provider]);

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
			setNotice("Public details updated.");
			await refetch();
		},
		onError: (err) => {
			setErrorMessage(err instanceof Error ? err.message : "Unable to update your public details.");
		},
	});

	const currentTabCount = useMemo(() => form.workingDays.length, [form.workingDays.length]);

	if (sessionLoading) {
		return <main className="space-y-4">Loading profile...</main>;
	}

	if (!session?.user) {
		return (
			<main className="space-y-3 rounded-2xl border border-border bg-card p-4">
				<h1 className="text-lg font-semibold">Sign in required</h1>
				<p className="text-sm text-muted-foreground">Please sign in to edit your public details.</p>
				<Link to="/sign-in" className="text-sm font-semibold underline">
					Sign in
				</Link>
			</main>
		);
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div className="flex items-start justify-between gap-3">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
							Public Details
						</p>
						<h1 className="mt-1 text-xl font-semibold">Edit the profile patients see</h1>
					</div>
				</div>

				{notice ? <p className="mt-3 rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-700">{notice}</p> : null}
				{errorMessage ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p> : null}
				{error ? <p className="mt-3 text-sm text-red-600">{error instanceof Error ? error.message : "Unable to load your profile."}</p> : null}

				<form
					className="mt-4 space-y-4"
					onSubmit={(event) => {
						event.preventDefault();
						void mutation.mutateAsync();
					}}
				>
					<div className="grid gap-3 sm:grid-cols-2">
						<input
							className="w-full rounded-xl border border-border bg-background px-3 py-2"
							placeholder="Username"
							value={form.username}
							onChange={(event) => setForm((prev) => ({ ...prev, username: event.target.value }))}
						/>
						<input
							className="w-full rounded-xl border border-border bg-background px-3 py-2"
							placeholder="Clinic name"
							value={form.placeName}
							onChange={(event) => setForm((prev) => ({ ...prev, placeName: event.target.value }))}
						/>
					</div>

					<div className="rounded-xl border border-border p-3">
						<label className="text-sm font-medium">Profile photo</label>
						<div className="mt-2">
							<UploadThingUpload
								endpoint="photo"
								kind="image"
								label="Upload profile photo"
								value={form.profilePhotoUrl}
								onValueChange={(next) => setForm((prev) => ({ ...prev, profilePhotoUrl: typeof next === "string" ? next : "" }))}
							/>
						</div>
					</div>

					<textarea
						className="min-h-28 w-full rounded-xl border border-border bg-background px-3 py-2"
						placeholder="Write a short bio for patients"
						value={form.description}
						onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
					/>

					<div className="grid gap-3 sm:grid-cols-2">
						<input className="w-full rounded-xl border border-border bg-background px-3 py-2" placeholder="Street" value={form.street} onChange={(event) => setForm((prev) => ({ ...prev, street: event.target.value }))} />
						<input className="w-full rounded-xl border border-border bg-background px-3 py-2" placeholder="City" value={form.city} onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))} />
						<input className="w-full rounded-xl border border-border bg-background px-3 py-2" placeholder="State" value={form.state} onChange={(event) => setForm((prev) => ({ ...prev, state: event.target.value }))} />
						<input className="w-full rounded-xl border border-border bg-background px-3 py-2" placeholder="Postal code" value={form.postalCode} onChange={(event) => setForm((prev) => ({ ...prev, postalCode: event.target.value }))} />
						<input className="w-full rounded-xl border border-border bg-background px-3 py-2" placeholder="Country" value={form.country} onChange={(event) => setForm((prev) => ({ ...prev, country: event.target.value }))} />
						<input className="w-full rounded-xl border border-border bg-background px-3 py-2" placeholder="Years of experience" type="number" value={form.yearsOfExperience} onChange={(event) => setForm((prev) => ({ ...prev, yearsOfExperience: event.target.value }))} />
						<input className="w-full rounded-xl border border-border bg-background px-3 py-2" placeholder="Support phone" value={form.supportPhone} onChange={(event) => setForm((prev) => ({ ...prev, supportPhone: event.target.value }))} />
						<input className="w-full rounded-xl border border-border bg-background px-3 py-2" placeholder="Support email" value={form.supportEmail} onChange={(event) => setForm((prev) => ({ ...prev, supportEmail: event.target.value }))} />
						<input className="w-full rounded-xl border border-border bg-background px-3 py-2" placeholder="Timezone" value={form.timezone} onChange={(event) => setForm((prev) => ({ ...prev, timezone: event.target.value }))} />
						<input className="w-full rounded-xl border border-border bg-background px-3 py-2" placeholder="Opens at" value={form.opensAt} onChange={(event) => setForm((prev) => ({ ...prev, opensAt: event.target.value }))} />
						<input className="w-full rounded-xl border border-border bg-background px-3 py-2" placeholder="Closes at" value={form.closesAt} onChange={(event) => setForm((prev) => ({ ...prev, closesAt: event.target.value }))} />
						<input className="w-full rounded-xl border border-border bg-background px-3 py-2" placeholder="Booking link" value={form.bookingLink} onChange={(event) => setForm((prev) => ({ ...prev, bookingLink: event.target.value }))} />
						<input className="w-full rounded-xl border border-border bg-background px-3 py-2" placeholder="Google Maps link" value={form.googleMapLink} onChange={(event) => setForm((prev) => ({ ...prev, googleMapLink: event.target.value }))} />
					</div>

					<div className="rounded-xl border border-border p-3">
						<p className="text-sm font-semibold">Working days</p>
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
						<p className="mt-2 text-xs text-muted-foreground">{currentTabCount} day(s) selected</p>
					</div>

					<button type="submit" disabled={mutation.isPending} className="rounded-xl bg-foreground px-4 py-2 text-sm font-semibold text-background">
						{mutation.isPending ? "Saving..." : "Save public details"}
					</button>
				</form>
			</section>
		</main>
	);
}
