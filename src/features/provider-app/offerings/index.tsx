import { useMemo, useState } from "react";
import Form from "#/components/form";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import { Button } from "@/components/ui/button";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { createOfferingFields, editOfferingFields, type CreateOfferingFormValues, type EditOfferingFormValues } from "./form";
import { addDefaultValues } from "#/components/form/helpers";
import type { OfferingRecord } from "./server";
import { useOfferingsManagement } from "./use-offerings-management";
import { toast } from "#/components/ui/toast";

export function OfferingsPage() {
	const {
		offerings,
		isLoading,
		isRefreshing,
		loadError,
		retry,
		save,
		remove,
		isSaving,
		isRemoving,
		createError,
		updateError,
		createFormErrors,
		updateFormErrors,
	} = useOfferingsManagement(true);
	const [editingId, setEditingId] = useState<string | null>(null);
	const [editorOpen, setEditorOpen] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const editingOffering = useMemo(
		() => offerings.find((offering) => offering.id === editingId) ?? null,
		[offerings, editingId],
	);

	const offeringFields = useMemo(() => {
		if (!editingOffering) return createOfferingFields;
		return addDefaultValues(editOfferingFields, {
			id: editingOffering.id,
			name: editingOffering.name,
			description: editingOffering.description ?? "",
			durationMinutes: editingOffering.durationMinutes,
			price: editingOffering.price,
			currency: editingOffering.currency,
			sortOrder: editingOffering.sortOrder,
		});
	}, [editingOffering]);
	const mutationError = editingId ? updateError : createError;
	const mutationFormErrors = editingId ? updateFormErrors : createFormErrors;

	async function handleSubmit(data: CreateOfferingFormValues | EditOfferingFormValues) {
		setErrorMessage(null);
		try {
			await save({ id: editingId ?? undefined, input: data });
			toast.add({ title: editingId ? "Offering updated" : "Offering created", type: "success" });
			setEditingId(null);
			setEditorOpen(false);
		} catch (error) {
			setErrorMessage(error instanceof Error ? error.message : "Unable to save offering.");
		}
	}

	async function handleDelete(id: string) {
		setErrorMessage(null);
		try {
			await remove(id);
			toast.add({ title: "Offering removed", type: "success" });
		} catch (error) {
			setErrorMessage(error instanceof Error ? error.message : "Unable to delete offering.");
		}
	}

	function startEdit(offering: OfferingRecord) {
		setEditingId(offering.id);
		setEditorOpen(true);
		setErrorMessage(null);
	}

	function closeEditor() {
		setEditingId(null);
		setEditorOpen(false);
		setErrorMessage(null);
	}

	function startCreate() {
		setEditingId(null);
		setEditorOpen(true);
		setErrorMessage(null);
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div className="flex items-start justify-between gap-3">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Offerings</p>
						<h1 className="mt-1 text-xl font-semibold">Manage consultation types</h1>
					</div>
					<Button type="button" onClick={startCreate}>Add offering</Button>
				</div>

				{errorMessage ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p> : null}
				{loadError ? (
					<div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert">
						<span>{loadError instanceof Error ? loadError.message : "Unable to load offerings."}</span>
						<Button type="button" size="sm" variant="outline" onClick={() => void retry()}>Retry</Button>
					</div>
				) : null}

				<h2 className="text-lg font-semibold">Current offerings</h2>
				{isLoading ? <p className="mt-2 text-sm text-muted-foreground" role="status" aria-live="polite">Loading offerings...</p> : null}
				{isRefreshing ? <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">Updating offerings...</p> : null}
				{offerings.length === 0 && !isLoading && !loadError ? (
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
										<AlertDialog>
											<AlertDialogTrigger render={<Button type="button" size="sm" variant="destructive" disabled={isRemoving} />}>
												Delete
											</AlertDialogTrigger>
											<AlertDialogContent>
												<AlertDialogHeader>
													<AlertDialogTitle>Delete this offering?</AlertDialogTitle>
													<AlertDialogDescription>This permanently removes the consultation type from your public profile.</AlertDialogDescription>
												</AlertDialogHeader>
												<AlertDialogFooter>
													<AlertDialogCancel>Cancel</AlertDialogCancel>
													<AlertDialogAction onClick={() => void handleDelete(offering.id)}>Delete offering</AlertDialogAction>
												</AlertDialogFooter>
											</AlertDialogContent>
										</AlertDialog>
									</div>
								</div>
							</li>
						))}
					</ul>
				)}
			</section>

			<ResponsiveFormOverlay
				description={editingId ? "Update the consultation details patients see." : "Add a consultation type patients can choose."}
				onOpenChange={(open) => {
					if (!open) closeEditor();
				}}
				open={editorOpen}
				title={editingId ? "Edit offering" : "Add offering"}
			>
				<Form key={editingId ?? "new"} fields={offeringFields} errors={mutationFormErrors ?? undefined} onSubmit={handleSubmit}>
					{(Render) => (
						<>
							<Render className="grid gap-3 sm:grid-cols-2" />
							{mutationError ? <p className="mt-3 text-sm text-destructive">{mutationError}</p> : null}
							{errorMessage ? <p className="mt-3 text-sm text-destructive">{errorMessage}</p> : null}
							<div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
								<Button type="button" variant="outline" onClick={closeEditor}>Cancel</Button>
								<Button type="submit" disabled={isSaving}>
									{isSaving ? "Saving..." : editingId ? "Save offering" : "Add offering"}
								</Button>
							</div>
						</>
					)}
				</Form>
			</ResponsiveFormOverlay>
		</main>
	);
}
