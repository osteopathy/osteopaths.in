import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { HugeiconsIcon } from "@hugeicons/react";
import { Package01Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Textarea } from "#/components/ui/textarea";
import { toast } from "#/components/ui/toast";
import { createServiceFn, listAdminServicesFn } from "./functions";
import { slugify, statusVariant } from "./lifecycle";

function formatDate(value: Date | null | undefined) {
	if (!value) return "—";
	return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
}

function CreateServiceForm({ onCreated }: { onCreated: (serviceId: string) => void }) {
	const [name, setName] = useState("");
	const [slug, setSlug] = useState("");
	const [slugTouched, setSlugTouched] = useState(false);
	const [description, setDescription] = useState("");
	const createService = useServerFn(createServiceFn);
	const queryClient = useQueryClient();

	const suggestedSlug = useMemo(() => slugify(name), [name]);
	const effectiveSlug = slugTouched ? slug : suggestedSlug;

	const mutation = useMutation({
		mutationFn: () => createService({ data: { name, slug: effectiveSlug, description } }),
		onSuccess: (service) => {
			setName("");
			setSlug("");
			setSlugTouched(false);
			setDescription("");
			void queryClient.invalidateQueries({ queryKey: ["admin", "services"] });
			toast.add({ title: "Service created", description: `${service.name} was created as a draft.`, type: "success" });
			onCreated(service.id);
		},
		onError: (error) => {
			toast.add({ title: "Could not create Service", description: error instanceof Error ? error.message : "Please try again.", type: "error" });
		},
	});

	return (
		<form
			className="space-y-4"
			onSubmit={(event) => {
				event.preventDefault();
				mutation.mutate();
			}}
		>
			<div className="space-y-1.5">
				<Label htmlFor="service-name">Name</Label>
				<Input id="service-name" required value={name} onChange={(event) => setName(event.target.value)} placeholder="Photography" />
			</div>
			<div className="space-y-1.5">
				<Label htmlFor="service-slug">Slug</Label>
				<Input
					id="service-slug"
					required
					value={effectiveSlug}
					onChange={(event) => {
						setSlugTouched(true);
						setSlug(event.target.value);
					}}
					placeholder="photography"
				/>
				<p className="text-xs text-muted-foreground">Auto-suggested from the name. Cannot be changed once the Service is created.</p>
			</div>
			<div className="space-y-1.5">
				<Label htmlFor="service-description">Description</Label>
				<Textarea id="service-description" required value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What this vertical is for." />
			</div>
			<Button type="submit" disabled={mutation.isPending || !name.trim() || !effectiveSlug.trim() || !description.trim()}>
				{mutation.isPending ? "Creating…" : "Create Service"}
			</Button>
		</form>
	);
}

export function AdminServicesPage() {
	const navigate = useNavigate();
	const loadServices = useServerFn(listAdminServicesFn);
	const { data, isLoading, error, refetch } = useQuery({
		queryKey: ["admin", "services"],
		queryFn: () => loadServices(),
	});

	return (
		<main className="space-y-5">
			<section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
				<div className="flex flex-wrap items-start justify-between gap-4">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Admin / Services</p>
						<h1 className="mt-1 text-2xl font-semibold tracking-tight">Service directory</h1>
						<p className="mt-1 max-w-2xl text-sm text-muted-foreground">Stand up new verticals and manage every Service's lifecycle, Specializations, and Stat definitions.</p>
					</div>
					<div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2">
						<HugeiconsIcon icon={Package01Icon} className="size-4 text-muted-foreground" />
						<span className="text-sm font-medium">{data?.length ?? 0} services</span>
					</div>
				</div>
			</section>

			<section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
				<div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
					<div className="mb-3 flex items-center justify-between gap-2">
						<h2 className="font-semibold">All services</h2>
					</div>
					{error ? (
						<div className="mb-3 flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert">
							<span>Unable to load services.</span>
							<Button variant="outline" size="sm" onClick={() => void refetch()}>Retry</Button>
						</div>
					) : null}
					{isLoading ? (
						<p className="p-8 text-center text-sm text-muted-foreground" role="status">Loading services...</p>
					) : !data?.length ? (
						<p className="p-8 text-center text-sm text-muted-foreground">No services yet. Create the first one to get started.</p>
					) : (
						<ul className="space-y-2">
							{data.map((service) => (
								<li key={service.id}>
									<Link
										to="/admin/services/$serviceId"
										params={{ serviceId: service.id }}
										className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4 transition hover:border-primary/40 hover:bg-muted/40"
									>
										<div className="min-w-0">
											<div className="flex items-center gap-2">
												<p className="font-medium">{service.name}</p>
												<Badge variant={statusVariant(service.status)}>{service.status}</Badge>
											</div>
											<p className="mt-1 text-xs text-muted-foreground">/{service.slug}</p>
										</div>
										<div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
											<span>{service.providerCount} providers</span>
											<span>{service.applicationCount} applications</span>
											<span>{service.specializationCount} specializations</span>
											<span>{service.statDefinitionCount} stats</span>
											<span>Created {formatDate(service.createdAt)}</span>
										</div>
									</Link>
								</li>
							))}
						</ul>
					)}
				</div>

				<div className="h-fit rounded-2xl border border-border bg-card p-5 shadow-sm">
					<div className="mb-4 flex items-center gap-2">
						<HugeiconsIcon icon={PlusSignIcon} className="size-4 text-muted-foreground" />
						<h2 className="font-semibold">Create a Service</h2>
					</div>
					<CreateServiceForm onCreated={(serviceId) => void navigate({ to: "/admin/services/$serviceId", params: { serviceId } })} />
				</div>
			</section>
		</main>
	);
}
