import { useMemo, useState } from "react";
import Form from "#/components/form";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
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
import { useProviderServiceParam } from "../use-provider-service-param";
import { createVideoTestimonialFields, createWrittenTestimonialFields } from "./form";
import { deleteTestimonialFn, upsertVideoTestimonialFn, upsertWrittenTestimonialFn } from "./functions";
import type { ProviderContent } from "./server";
import { useProviderContent } from "./use-provider-content";

type Testimonial = ProviderContent["testimonials"][number];
type Editing = { kind: "text" | "video"; testimonial?: Testimonial } | null;

export function TestimonialsPage() {
	const service = useProviderServiceParam();
	const [editing, setEditing] = useState<Editing>(null);
	const { data, isLoading, error, refetch, invalidate } = useProviderContent();

	const afterSave = async (title: string) => {
		toast.add({ title, type: "success" });
		setEditing(null);
		await invalidate();
	};
	const { onSubmit: saveWritten, error: writtenError, formErrors: writtenFormErrors, isPending: isSavingWritten } =
		useFormServerMutation(upsertWrittenTestimonialFn, { onSuccess: () => afterSave("Testimonial saved") });
	const { onSubmit: saveVideo, error: videoError, formErrors: videoFormErrors, isPending: isSavingVideo } =
		useFormServerMutation(upsertVideoTestimonialFn, { onSuccess: () => afterSave("Video testimonial saved") });
	const { onSubmit: remove, error: removeError, isPending: isRemoving } = useFormServerMutation(deleteTestimonialFn, {
		onSuccess: async () => {
			toast.add({ title: "Testimonial removed", type: "success" });
			await invalidate();
		},
	});

	const writtenFields = useMemo(() => createWrittenTestimonialFields(editing?.kind === "text" ? editing.testimonial : undefined), [editing]);
	const videoFields = useMemo(() => createVideoTestimonialFields(editing?.kind === "video" ? editing.testimonial : undefined), [editing]);

	const written = data?.testimonials.filter((testimonial) => testimonial.kind === "text") ?? [];
	const videos = data?.testimonials.filter((testimonial) => testimonial.kind === "video") ?? [];
	const isEditingExisting = Boolean(editing?.testimonial);

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Profile</p>
				<h1 className="mt-1 text-xl font-semibold">Client testimonials</h1>
				<p className="mt-1 text-sm text-muted-foreground">Written and video testimonials are shown on your public profile.</p>
				{removeError ? <p className="mt-3 text-sm text-red-600">{removeError}</p> : null}
				{error ? <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-destructive" role="alert"><span>{error instanceof Error ? error.message : "Unable to load testimonials."}</span><Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>Retry</Button></div> : null}
				{isLoading ? <p className="mt-4 text-sm text-muted-foreground" role="status" aria-live="polite">Loading testimonials...</p> : null}
			</section>

			<TestimonialList
				title="Written testimonials"
				emptyText="No written testimonials yet."
				addLabel="Add testimonial"
				items={written}
				isRemoving={isRemoving}
				onAdd={() => setEditing({ kind: "text" })}
				onEdit={(testimonial) => setEditing({ kind: "text", testimonial })}
				onRemove={(id) => void remove({ service, id })}
				renderBody={(testimonial) => <p className="mt-1 text-sm text-muted-foreground">&ldquo;{testimonial.message}&rdquo;</p>}
			/>
			<TestimonialList
				title="Video testimonials"
				emptyText="No video testimonials yet."
				addLabel="Add video testimonial"
				items={videos}
				isRemoving={isRemoving}
				onAdd={() => setEditing({ kind: "video" })}
				onEdit={(testimonial) => setEditing({ kind: "video", testimonial })}
				onRemove={(id) => void remove({ service, id })}
				renderBody={(testimonial) =>
					testimonial.videoUrl ? <video src={testimonial.videoUrl} controls preload="metadata" className="mt-2 max-h-56 w-full rounded-lg bg-black" /> : null
				}
			/>

			<ResponsiveFormOverlay
				description={editing?.kind === "video" ? "Upload a short video from a client." : "Add what a client said about their experience."}
				onOpenChange={(open) => {
					if (!open) setEditing(null);
				}}
				open={editing !== null}
				title={`${isEditingExisting ? "Edit" : "Add"} ${editing?.kind === "video" ? "video testimonial" : "testimonial"}`}
			>
				{editing?.kind === "video" ? (
					<Form key={editing.testimonial?.id ?? "new-video"} className="space-y-4" fields={videoFields} errors={videoFormErrors ?? undefined} onSubmit={async (formData) => { await saveVideo({ service, ...formData }); }}>
						{(Render) => <><Render className="flex min-w-0 flex-col gap-5" />{videoError ? <p className="text-sm text-red-600">{videoError}</p> : null}<Button type="submit" disabled={isSavingVideo}>{isSavingVideo ? "Saving..." : "Save video testimonial"}</Button></>}
					</Form>
				) : editing ? (
					<Form key={editing.testimonial?.id ?? "new-written"} className="space-y-4" fields={writtenFields} errors={writtenFormErrors ?? undefined} onSubmit={async (formData) => { await saveWritten({ service, ...formData }); }}>
						{(Render) => <><Render className="flex min-w-0 flex-col gap-5" />{writtenError ? <p className="text-sm text-red-600">{writtenError}</p> : null}<Button type="submit" disabled={isSavingWritten}>{isSavingWritten ? "Saving..." : "Save testimonial"}</Button></>}
					</Form>
				) : null}
			</ResponsiveFormOverlay>
		</main>
	);
}

function TestimonialList({
	title,
	emptyText,
	addLabel,
	items,
	isRemoving,
	onAdd,
	onEdit,
	onRemove,
	renderBody,
}: {
	title: string;
	emptyText: string;
	addLabel: string;
	items: Testimonial[];
	isRemoving: boolean;
	onAdd: () => void;
	onEdit: (testimonial: Testimonial) => void;
	onRemove: (id: string) => void;
	renderBody: (testimonial: Testimonial) => React.ReactNode;
}) {
	return (
		<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<h2 className="text-base font-semibold">{title}</h2>
				<Button type="button" onClick={onAdd}>{addLabel}</Button>
			</div>
			{items.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">{emptyText}</p> : null}
			<ul className="mt-3 space-y-3">
				{items.map((testimonial) => (
					<li key={testimonial.id} className="rounded-xl border border-border p-3">
						<div className="flex items-start justify-between gap-3">
							<div className="min-w-0 flex-1">
								<p className="font-semibold">{testimonial.patientName}</p>
								{renderBody(testimonial)}
							</div>
							<div className="flex flex-wrap items-center gap-2">
								<Button type="button" variant="outline" size="sm" onClick={() => onEdit(testimonial)}>Edit</Button>
								<AlertDialog>
									<AlertDialogTrigger render={<Button type="button" variant="outline" size="sm" disabled={isRemoving} />}>Delete</AlertDialogTrigger>
									<AlertDialogContent>
										<AlertDialogHeader>
											<AlertDialogTitle>Remove this testimonial?</AlertDialogTitle>
											<AlertDialogDescription>It is removed from your public profile.</AlertDialogDescription>
										</AlertDialogHeader>
										<AlertDialogFooter>
											<AlertDialogCancel>Cancel</AlertDialogCancel>
											<AlertDialogAction onClick={() => onRemove(testimonial.id)}>Remove</AlertDialogAction>
										</AlertDialogFooter>
									</AlertDialogContent>
								</AlertDialog>
							</div>
						</div>
					</li>
				))}
			</ul>
		</section>
	);
}
