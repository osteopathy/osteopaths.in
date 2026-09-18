import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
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
} from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";
import { toast } from "#/components/ui/toast";
import { providerAppQueryKeys } from "../query-options";
import {
	deactivatePracticeLocationFn,
	getProviderLocationSettingsFn,
	reactivatePracticeLocationFn,
	setAppointmentLocationModeFn,
	setPrimaryPracticeLocationFn,
} from "./functions";
import { PracticeLocationEditor } from "./editor";
import type { PracticeLocation } from "./types";
import { useProviderServiceParam } from "../use-provider-service-param";

export function AppointmentLocationsPage() {
	const service = useProviderServiceParam();
	const queryClient = useQueryClient();
	const query = useQuery({
		queryKey: providerAppQueryKeys.locations,
		queryFn: () => getProviderLocationSettingsFn({ data: { service } }),
	});
	const [editorOpen, setEditorOpen] = useState(false);
	const [editingLocation, setEditingLocation] = useState<PracticeLocation | null>(null);
	const [saving, setSaving] = useState(false);
	const [pageError, setPageError] = useState<string | null>(null);
	const data = query.data;
	const primaryLocation = data?.locations.find((location) => location.isPrimary);

	async function refresh() {
		await queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.locations });
	}

	async function run(action: () => Promise<unknown>, title: string) {
		setSaving(true);
		setPageError(null);
		try {
			await action();
			toast.add({ title, type: "success" });
			await refresh();
		} catch (error) {
			const message = error instanceof Error ? error.message : "Unable to save changes.";
			setPageError(message);
			toast.add({ title: message, type: "error" });
		} finally {
			setSaving(false);
		}
	}

	function startCreate() {
		setEditingLocation(null);
		setEditorOpen(true);
	}

	function startEdit(location: PracticeLocation) {
		setEditingLocation(location);
		setEditorOpen(true);
	}

	function closeEditor() {
		setEditingLocation(null);
		setEditorOpen(false);
	}

	if (query.isLoading) {
		return <main><p className="text-sm text-muted-foreground" role="status">Loading locations...</p></main>;
	}

	if (!data) {
		return <main><p className="text-sm text-destructive" role="alert">Unable to load locations.</p></main>;
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<fieldset>
					<legend className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Appointment location</legend>
					<h1 className="mt-1 text-xl font-semibold">Locations</h1>
					<p id="appointment-location-mode-description" className="mt-1 text-sm text-muted-foreground">
						Use one address for all Appointments, or configure the Practice locations where you offer Appointments.
					</p>
					<div className="mt-4 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-describedby="appointment-location-mode-description">
						{(["single", "multiple"] as const).map((mode) => (
							<label
								key={mode}
								className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm font-medium has-[:checked]:border-primary has-[:checked]:bg-primary/5"
							>
								<input
									type="radio"
									name="appointment-location-mode"
									value={mode}
									checked={data.mode === mode}
									disabled={saving}
									onChange={() => void run(
										() => setAppointmentLocationModeFn({ data: { service, mode } }),
										`Using ${mode} location mode`,
									)}
								/>
								<span>{mode === "single" ? "Single location" : "Multiple locations"}</span>
							</label>
						))}
					</div>
				</fieldset>
				{pageError ? <p className="mt-3 text-sm text-destructive" role="alert">{pageError}</p> : null}
			</section>

			{data.mode === "single" ? (
				<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
					<h2 className="font-semibold">Current address</h2>
					<p className="mt-1 text-sm text-muted-foreground">
						This primary Practice location is the address used for future Appointments. Its enabled Offerings are available there.
					</p>
					{primaryLocation ? (
						<div className="mt-4">
							<PracticeLocationEditor
								location={primaryLocation}
								offerings={data.offerings}
								onCancel={() => undefined}
								onSaved={() => undefined}
								submitLabel="Save address"
							/>
						</div>
					) : (
						<p className="mt-4 text-sm text-destructive" role="alert">Unable to find your primary Practice location.</p>
					)}
				</section>
			) : (
				<PracticeLocations
					locations={data.locations}
					saving={saving}
					onCreate={startCreate}
					onEdit={startEdit}
					onDeactivate={(location) => void run(
						() => deactivatePracticeLocationFn({ data: { service, locationId: location.id } }),
						"Location deactivated",
					)}
					onMakePrimary={(location) => void run(
						() => setPrimaryPracticeLocationFn({ data: { service, locationId: location.id } }),
						"Primary Practice location updated",
					)}
					onReactivate={(location) => void run(
						() => reactivatePracticeLocationFn({ data: { service, locationId: location.id } }),
						"Practice location reactivated",
					)}
				/>
			)}

			<ResponsiveFormOverlay
				description={editingLocation
					? "Update this Practice location and choose the Offerings available there."
					: "Add a Practice location and choose the Offerings available there."}
				onOpenChange={(open) => {
					if (!open) closeEditor();
				}}
				open={editorOpen}
				title={editingLocation ? "Edit Practice location" : "Add Practice location"}
			>
				<PracticeLocationEditor
					key={editingLocation?.id ?? "new"}
					location={editingLocation ?? undefined}
					offerings={data.offerings}
					onCancel={closeEditor}
					onSaved={closeEditor}
				/>
			</ResponsiveFormOverlay>
		</main>
	);
}

function PracticeLocations({
	locations,
	saving,
	onCreate,
	onEdit,
	onDeactivate,
	onMakePrimary,
	onReactivate,
}: {
	locations: PracticeLocation[];
	saving: boolean;
	onCreate: () => void;
	onEdit: (location: PracticeLocation) => void;
	onDeactivate: (location: PracticeLocation) => void;
	onMakePrimary: (location: PracticeLocation) => void;
	onReactivate: (location: PracticeLocation) => void;
}) {
	return (
		<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
				<div>
					<h2 className="font-semibold">Practice locations</h2>
					<p className="mt-1 text-sm text-muted-foreground">Edit each location to explicitly enable the Offerings available there.</p>
				</div>
				<Button type="button" className="min-h-11 sm:self-start" onClick={onCreate}>Add location</Button>
			</div>
			<ul className="mt-4 space-y-3">
				{locations.map((location) => (
					<li key={location.id} className="rounded-xl border border-border bg-background p-3">
						<div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
							<div>
								<p className="font-semibold">
									{location.name}
									{location.isPrimary ? <span className="ml-2 text-xs font-normal text-muted-foreground">(Primary)</span> : null}
								</p>
								<p className="text-sm text-muted-foreground">{location.street}, {location.city}, {location.state}</p>
								<p className="mt-1 text-xs text-muted-foreground">
									{location.isActive
										? `${location.enabledOfferingIds.length} Offering${location.enabledOfferingIds.length === 1 ? "" : "s"} enabled`
										: "Inactive configuration"}
								</p>
							</div>
							<div className="flex flex-wrap gap-2">
								{location.isActive && !location.isPrimary ? (
									<Button className="min-h-11" size="sm" variant="outline" disabled={saving} onClick={() => onMakePrimary(location)}>Make primary</Button>
								) : null}
								<Button className="min-h-11" size="sm" variant="outline" onClick={() => onEdit(location)}>Edit</Button>
								{location.isActive && !location.isPrimary ? (
									<AlertDialog>
										<AlertDialogTrigger render={<Button className="min-h-11" size="sm" variant="destructive" disabled={saving} />}>Deactivate</AlertDialogTrigger>
										<AlertDialogContent>
											<AlertDialogHeader>
												<AlertDialogTitle>Deactivate {location.name}?</AlertDialogTitle>
												<AlertDialogDescription>Schedule windows will be reassigned to the primary Practice location. Existing Appointments remain unchanged.</AlertDialogDescription>
											</AlertDialogHeader>
											<AlertDialogFooter>
												<AlertDialogCancel>Cancel</AlertDialogCancel>
												<AlertDialogAction onClick={() => onDeactivate(location)}>Deactivate location</AlertDialogAction>
											</AlertDialogFooter>
										</AlertDialogContent>
									</AlertDialog>
								) : null}
								{!location.isActive ? (
									<Button className="min-h-11" size="sm" variant="outline" disabled={saving} onClick={() => onReactivate(location)}>Reactivate</Button>
								) : null}
							</div>
						</div>
					</li>
				))}
			</ul>
		</section>
	);
}
