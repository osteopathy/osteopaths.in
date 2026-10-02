import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import Form from "#/components/form";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";
import { authClient } from "#/lib/auth-client";
import { createEventFn, deleteEventFn, updateEventFn } from "./functions";
import { createEventFields, editEventFields, type CreateEventFormValues, type EditEventFormValues } from "./form";
import { addDefaultValues, updateFormFields } from "#/components/form/helpers";
import { calendarDateInZone } from "#/features/osteopathy/calendar-date";
import { toast } from "#/components/ui/toast";
import { eventsQueryOptions, providerAppQueryKeys } from "../query-options";
import { useProviderServiceParam } from "../use-provider-service-param";

export function EventsPage() {
	const service = useProviderServiceParam();
	const { data: session } = authClient.useSession();
	const [editingId, setEditingId] = useState<string | null>(null);
	const [editorOpen, setEditorOpen] = useState(false);
	const queryClient = useQueryClient();
	const { data: events = [], isLoading, isFetching, error, refetch } = useQuery(eventsQueryOptions(service));
	const { onSubmit: save, error: saveError, formErrors, isPending: isSaving } = useFormServerMutation(editingId ? updateEventFn : createEventFn, {
		onSuccess: async () => { toast.add({ title: editingId ? "Event updated" : "Event created", type: "success" }); setEditingId(null); setEditorOpen(false); await queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.events }); },
	});
	const remove = useServerFn(deleteEventFn);
	const [isRemoving, setIsRemoving] = useState(false);
	const [removeError, setRemoveError] = useState<string | null>(null);
	const editingEvent = events.find((event) => event.id === editingId) ?? null;
	const fields = useMemo(() => {
		if (!editingEvent) {
			const defaultZone = createEventFields.timezone.defaultValue;
			let next = updateFormFields(createEventFields, ["schedule", "startsAt"], "defaultValue", calendarDateInZone(new Date(Date.now() + 86400000), defaultZone));
			next = updateFormFields(next, ["schedule", "endsAt"], "defaultValue", calendarDateInZone(new Date(Date.now() + 86400000), defaultZone));
			return next;
		}
		return addDefaultValues(editEventFields, {
			id: editingEvent.id,
			title: editingEvent.title,
			description: editingEvent.description,
			schedule: {
				startsAt: calendarDateInZone(new Date(editingEvent.startsAt), editingEvent.timezone),
				endsAt: calendarDateInZone(new Date(editingEvent.endsAt), editingEvent.timezone),
			},
			timezone: editingEvent.timezone,
		});
	}, [editingEvent]);

	async function handleSave(data: CreateEventFormValues | EditEventFormValues) {
		await save({ service, ...data });
	}

	async function handleDelete(id: string) {
		setIsRemoving(true); setRemoveError(null);
		try { await remove({ data: { service, id } }); toast.add({ title: "Event removed", type: "success" }); await queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.events }); } catch (error) { setRemoveError(error instanceof Error ? error.message : "Unable to remove event."); } finally { setIsRemoving(false); }
	}

	if (!session?.user) return <main className="rounded-2xl border border-border bg-card p-4"><h1 className="text-lg font-semibold">Events</h1><p className="mt-1 text-sm text-muted-foreground">Please sign in to manage events.</p></main>;
	return <main className="space-y-4">
		<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
			<div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Contents</p><h1 className="mt-1 text-xl font-semibold">Events</h1><p className="mt-1 text-sm text-muted-foreground">Plan workshops, seminars, and virtual sessions.</p></div><Button type="button" onClick={() => { setEditingId(null); setEditorOpen(true); }}>Add event</Button></div>
			{error ? <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-destructive" role="alert"><span>Unable to load events.</span><Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>Retry</Button></div> : null}
			{isLoading ? <p className="mt-4 text-sm text-muted-foreground" role="status" aria-live="polite">Loading events...</p> : null}
			{isFetching && !isLoading ? <p className="mt-4 text-xs text-muted-foreground" aria-live="polite">Updating events...</p> : null}
			{events.length === 0 && !isLoading && !error ? <p className="mt-4 text-sm text-muted-foreground">No events added yet.</p> : null}
			<ul className="mt-4 space-y-3">{events.map((event) => <li key={event.id} className="rounded-xl border border-border bg-background p-3"><div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{event.title}</p><p className="mt-1 text-sm text-muted-foreground">{event.startsAt.toLocaleDateString()} · {event.format}</p><p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted-foreground">{event.status}</p></div><div className="flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" onClick={() => { setEditingId(event.id); setEditorOpen(true); }}>Edit</Button><AlertDialog><AlertDialogTrigger render={<Button type="button" variant="outline" size="sm" disabled={isRemoving} />}>Delete</AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete this event?</AlertDialogTitle><AlertDialogDescription>This removes the event and its organizer record.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => void handleDelete(event.id)}>Delete event</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div></div></li>)}</ul>
			{saveError || removeError ? <p className="mt-3 text-sm text-destructive">{saveError || removeError}</p> : null}
		</section>
		<ResponsiveFormOverlay description={editingId ? "Update this event." : "Add an event for your patients and community."} onOpenChange={(open) => { if (!open) { setEditorOpen(false); setEditingId(null); } }} open={editorOpen} title={editingId ? "Edit event" : "Add event"}>
			<Form key={editingId ?? "new"} fields={fields} onSubmit={handleSave} errors={formErrors ?? undefined}>
				{(Render) => <><Render className="flex min-w-0 flex-col gap-5" /><div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button type="button" variant="outline" onClick={() => { setEditorOpen(false); setEditingId(null); }}>Cancel</Button><Button type="submit" disabled={isSaving}>{isSaving ? "Saving..." : editingId ? "Save event" : "Add event"}</Button></div></>}
			</Form>
		</ResponsiveFormOverlay>
	</main>;
}
