import { useMemo, useState } from "react";
import Form from "#/components/form";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { toast } from "#/components/ui/toast";
import { PUBLIC_SOCIAL_PLATFORMS } from "#/features/osteopathy/public-social-links";
import { useProviderServiceParam } from "../use-provider-service-param";
import { createSocialLinkFields } from "./form";
import { deleteSocialLinkFn, moveSocialLinkFn, upsertSocialLinkFn } from "./functions";
import type { ProviderContent } from "./server";
import { useProviderContent } from "./use-provider-content";

type SocialLink = ProviderContent["socialLinks"][number];
type Editing = { link?: SocialLink } | null;

const PLATFORM_LABELS: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", linkedin: "LinkedIn" };

export function SocialLinksSection() {
	const service = useProviderServiceParam();
	const [editing, setEditing] = useState<Editing>(null);
	const { data, isLoading, error, refetch, invalidate } = useProviderContent();

	const { onSubmit: save, error: saveError, formErrors, isPending: isSaving } = useFormServerMutation(upsertSocialLinkFn, {
		onSuccess: async () => {
			toast.add({ title: "Link saved", type: "success" });
			setEditing(null);
			await invalidate();
		},
	});
	const { onSubmit: remove, error: removeError, isPending: isRemoving } = useFormServerMutation(deleteSocialLinkFn, {
		onSuccess: async () => {
			toast.add({ title: "Link removed", type: "success" });
			await invalidate();
		},
	});
	const { onSubmit: move, error: moveError, isPending: isMoving } = useFormServerMutation(moveSocialLinkFn, {
		onSuccess: async () => {
			await invalidate();
		},
	});
	const fields = useMemo(() => createSocialLinkFields(editing?.link), [editing]);
	const links = data?.socialLinks ?? [];

	return (
		<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h2 className="text-base font-semibold">Online presence</h2>
					<p className="mt-1 text-sm text-muted-foreground">Instagram, Facebook and LinkedIn links are shown on your public profile, in this order.</p>
				</div>
				<Button type="button" onClick={() => setEditing({})}>Add link</Button>
			</div>
			{removeError || moveError ? <p className="mt-3 text-sm text-red-600">{removeError ?? moveError}</p> : null}
			{error ? <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-destructive" role="alert"><span>{error instanceof Error ? error.message : "Unable to load your links."}</span><Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>Retry</Button></div> : null}
			{isLoading ? <p className="mt-3 text-sm text-muted-foreground" role="status" aria-live="polite">Loading links...</p> : null}
			{!isLoading && !error && links.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No links added yet.</p> : null}
			<ul className="mt-3 space-y-2">
				{links.map((link, index) => {
					const isShown = (PUBLIC_SOCIAL_PLATFORMS as readonly string[]).includes(link.platform);
					return (
						<li key={link.id} className="rounded-xl border border-border p-3">
							<div className="flex flex-wrap items-center justify-between gap-3">
								<div className="min-w-0 flex-1">
									<p className="font-semibold">{PLATFORM_LABELS[link.platform] ?? link.platform}</p>
									<p className="truncate text-sm text-muted-foreground">{link.url}</p>
									{isShown ? null : <p className="mt-1 text-xs text-muted-foreground">Not shown on your public profile.</p>}
								</div>
								<div className="flex flex-wrap items-center gap-2">
									<Button type="button" variant="outline" size="sm" aria-label={`Move ${link.platform} up`} disabled={index === 0 || isMoving} onClick={() => void move({ service, id: link.id, direction: "up" })}>Up</Button>
									<Button type="button" variant="outline" size="sm" aria-label={`Move ${link.platform} down`} disabled={index === links.length - 1 || isMoving} onClick={() => void move({ service, id: link.id, direction: "down" })}>Down</Button>
									<Button type="button" variant="outline" size="sm" onClick={() => setEditing({ link })}>Edit</Button>
									<Button type="button" variant="outline" size="sm" disabled={isRemoving} onClick={() => void remove({ service, id: link.id })}>Remove</Button>
								</div>
							</div>
						</li>
					);
				})}
			</ul>

			<ResponsiveFormOverlay
				description="Add a full link to your profile on this platform."
				onOpenChange={(open) => {
					if (!open) setEditing(null);
				}}
				open={editing !== null}
				title={editing?.link ? "Edit link" : "Add link"}
			>
				{editing ? (
					<Form key={editing.link?.id ?? "new"} className="space-y-4" fields={fields} errors={formErrors ?? undefined} onSubmit={async (formData) => { await save({ service, ...formData }); }}>
						{(Render) => <><Render className="flex min-w-0 flex-col gap-5" />{saveError ? <p className="text-sm text-red-600">{saveError}</p> : null}<Button type="submit" disabled={isSaving}>{isSaving ? "Saving..." : "Save link"}</Button></>}
					</Form>
				) : null}
			</ResponsiveFormOverlay>
		</section>
	);
}
