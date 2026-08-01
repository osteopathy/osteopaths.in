import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
	createOfferingFn,
	deleteOfferingFn,
	listOfferingsFn,
	updateOfferingFn,
} from "#/features/provider-app/offerings.functions";
import type { OfferingRecord } from "#/features/provider-app/offerings.server";
import { authClient } from "#/lib/auth-client";

const EMPTY_FORM = {
	name: "",
	description: "",
	durationMinutes: "45",
	price: "3000",
	currency: "INR",
	sortOrder: "0",
};

export const Route = createFileRoute("/app/offerings")({
	component: OfferingsPage,
});

function OfferingsPage() {
	const { data: session } = authClient.useSession();
	const listOfferings = useServerFn(listOfferingsFn);
	const createOffering = useServerFn(createOfferingFn);
	const updateOffering = useServerFn(updateOfferingFn);
	const deleteOffering = useServerFn(deleteOfferingFn);
	const queryClient = useQueryClient();
	const [form, setForm] = useState(EMPTY_FORM);
	const [editingId, setEditingId] = useState<string | null>(null);
	const [notice, setNotice] = useState<string | null>(null);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const { data: offerings = [], isLoading, error } = useQuery<OfferingRecord[]>({
		queryKey: ["provider-app", "offerings"],
		queryFn: () => listOfferings(),
		enabled: Boolean(session?.user),
	});

	const saveMutation = useMutation({
		mutationFn: async () => {
			setNotice(null);
			setErrorMessage(null);
			const payload = {
				...form,
				durationMinutes: Number(form.durationMinutes || 0),
				price: Number(form.price || 0),
				sortOrder: Number(form.sortOrder || 0),
			};

			if (!payload.name.trim()) {
				throw new Error("Offering name is required.");
			}

			if (editingId) {
				return updateOffering({ data: { id: editingId, ...payload } });
			}

			return createOffering({ data: payload });
		},
		onSuccess: async () => {
			setNotice(editingId ? "Offering updated." : "Offering created.");
			setForm(EMPTY_FORM);
			setEditingId(null);
			await queryClient.invalidateQueries({ queryKey: ["provider-app", "offerings"] });
		},
		onError: (err) => {
			setErrorMessage(err instanceof Error ? err.message : "Unable to save offering.");
		},
	});

	const deleteMutation = useMutation({
		mutationFn: async (id: string) => deleteOffering({ data: { id } }),
		onSuccess: async () => {
			setNotice("Offering removed.");
			await queryClient.invalidateQueries({ queryKey: ["provider-app", "offerings"] });
		},
		onError: (err) => {
			setErrorMessage(err instanceof Error ? err.message : "Unable to delete offering.");
		},
	});

	function startEdit(offering: OfferingRecord) {
		setEditingId(offering.id);
		setForm({
			name: offering.name,
			description: offering.description || "",
			durationMinutes: String(offering.durationMinutes),
			price: String(offering.price),
			currency: offering.currency,
			sortOrder: String(offering.sortOrder),
		});
	}

	function resetForm() {
		setEditingId(null);
		setForm(EMPTY_FORM);
	}

	if (!session?.user) {
		return (
			<main className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
				<h1 className="text-lg font-semibold">Offerings</h1>
				<p className="text-sm text-muted-foreground">Please sign in to manage your consultation types.</p>
			</main>
		);
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div className="flex items-start justify-between gap-3">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Offerings</p>
						<h1 className="mt-1 text-xl font-semibold">Manage consultation types</h1>
					</div>
				</div>

				{notice ? <p className="mt-3 rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-700">{notice}</p> : null}
				{errorMessage ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p> : null}
				{error ? <p className="mt-3 text-sm text-red-600">{error instanceof Error ? error.message : "Unable to load offerings."}</p> : null}

				<form
					className="mt-4 grid gap-3 sm:grid-cols-2"
					onSubmit={(event) => {
						event.preventDefault();
						void saveMutation.mutateAsync();
					}}
				>
					<input
						className="w-full rounded-xl border border-border bg-background px-3 py-2"
						placeholder="Offering name"
						value={form.name}
						onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
					/>
					<select
						className="w-full rounded-xl border border-border bg-background px-3 py-2"
						value={form.currency}
						onChange={(event) => setForm((prev) => ({ ...prev, currency: event.target.value }))}
					>
						<option value="INR">INR</option>
						<option value="USD">USD</option>
						<option value="EUR">EUR</option>
						<option value="GBP">GBP</option>
						<option value="AUD">AUD</option>
					</select>
					<input
						type="number"
						min="1"
						className="w-full rounded-xl border border-border bg-background px-3 py-2"
						placeholder="Duration (minutes)"
						value={form.durationMinutes}
						onChange={(event) => setForm((prev) => ({ ...prev, durationMinutes: event.target.value }))}
					/>
					<input
						type="number"
						min="0"
						className="w-full rounded-xl border border-border bg-background px-3 py-2"
						placeholder="Price"
						value={form.price}
						onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))}
					/>
					<input
						type="number"
						className="w-full rounded-xl border border-border bg-background px-3 py-2"
						placeholder="Sort order"
						value={form.sortOrder}
						onChange={(event) => setForm((prev) => ({ ...prev, sortOrder: event.target.value }))}
					/>
					<textarea
						className="sm:col-span-2 min-h-24 w-full rounded-xl border border-border bg-background px-3 py-2"
						placeholder="Description"
						value={form.description}
						onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
					/>

					<div className="sm:col-span-2 flex flex-wrap items-center gap-2">
						<button type="submit" disabled={saveMutation.isPending} className="rounded-xl bg-foreground px-4 py-2 text-sm font-semibold text-background">
							{editingId ? "Save offering" : "Add offering"}
						</button>
						{editingId ? (
							<button type="button" onClick={resetForm} className="rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground">
								Cancel
							</button>
						) : null}
					</div>
				</form>
			</section>

			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<h2 className="text-lg font-semibold">Current offerings</h2>
				{isLoading ? <p className="mt-2 text-sm text-muted-foreground">Loading offerings...</p> : null}
				{offerings.length === 0 ? (
					<p className="mt-2 text-sm text-muted-foreground">No offerings added yet.</p>
				) : (
					<ul className="mt-3 space-y-3">
						{offerings.map((offering) => (
							<li key={offering.id} className="rounded-xl border border-border bg-background p-3">
								<div className="flex items-start justify-between gap-3">
									<div>
										<p className="font-semibold text-foreground">{offering.name}</p>
										<p className="text-sm text-muted-foreground">
											{offering.durationMinutes} min • {offering.currency} {offering.price}
										</p>
										{offering.description ? <p className="mt-1 text-sm text-muted-foreground">{offering.description}</p> : null}
									</div>
									<div className="flex gap-2">
										<button type="button" onClick={() => startEdit(offering)} className="text-sm font-semibold text-foreground underline">
											Edit
										</button>
										<button type="button" onClick={() => void deleteMutation.mutateAsync(offering.id)} className="text-sm font-semibold text-red-600 underline">
											Delete
							</button>
									</div>
								</div>
							</li>
						))}
					</ul>
				)}
			</section>
		</main>
	);
}
