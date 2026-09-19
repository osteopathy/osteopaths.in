import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { authClient } from "#/lib/auth-client";
import { visibleServicesQueryOptions } from "#/features/services/directory.query-options";
import { Button } from "#/components/ui/button";
import { Label } from "#/components/ui/label";
import { NativeSelect, NativeSelectOption } from "#/components/ui/native-select";
import Form from "#/components/form";
import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card";
import { ArrowRight01Icon, UserAdd01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export const Route = createFileRoute("/sign-in")({
	component: SignInPage
});

const signInFields = {
	email: {
		type: "text",
		label: "Email",
		required: true,
		placeholder: "you@example.com",
		validator: (value) => {
			const normalized = String(value ?? "").trim();
			if (!normalized) {
				return "Email is required.";
			}

			return /.+@.+\..+/.test(normalized)
				? true
				: "Please enter a valid email address.";
		},
		validateOn: ["blur", "submit"]
	},
	password: {
		type: "text",
		variant: "password",
		label: "Password",
		required: true,
		minLength: 8,
		validateOn: ["blur", "submit"]
	}
} as const satisfies FieldRecord;

const signInSchema = defineForm(signInFields);
type SignInValues = (typeof signInSchema)["~standard"]["types"]["output"];

function SignInPage() {
	const navigate = useNavigate();
	const { data: session, isPending: sessionPending } = authClient.useSession();
	const [submitting, setSubmitting] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [pickedService, setPickedService] = useState("");
	const { data: services = [], isPending: servicesPending } = useQuery(visibleServicesQueryOptions());
	// `retired` Services stay visible in the directory but no longer accept new
	// applications, so only `active` ones can be applied to.
	const applyableServices = services.filter((service) => service.status === "active");
	const selectedService = pickedService || (applyableServices.length === 1 ? applyableServices[0].slug : "");

	useEffect(() => {
		if (!sessionPending && session?.user) {
			void navigate({ to: "/$service/dashboard", params: { service: "osteopathy" } });
		}
	}, [navigate, session?.user, sessionPending]);

	async function handleSubmit(data: SignInValues) {
		setSubmitting(true);
		setErrorMessage(null);

		try {
			const result = await authClient.signIn.email({
				email: data.email.trim(),
				password: data.password,
			});

			if (result?.error) {
				setErrorMessage(result.error.message || "Unable to sign in.");
				return;
			}

			await navigate({ to: "/$service/dashboard", params: { service: "osteopathy" } });
		} catch (error) {
			setErrorMessage(error instanceof Error ? error.message : "Unable to sign in.");
		} finally {
			setSubmitting(false);
		}
	}

	return (
		<main className="page-wrap flex flex-1 items-center px-4 py-12 sm:py-16">
			<section className="mx-auto w-full max-w-md">
				<Card className="w-full border-border/70 shadow-xl shadow-black/5">
					<CardHeader className="gap-3 pb-5">
						<CardTitle className="text-2xl">Sign in</CardTitle>
						<CardDescription>Use your account to continue.</CardDescription>
					</CardHeader>
					<CardContent className="space-y-6">
						<Form fields={signInFields} onSubmit={handleSubmit} className="space-y-4">
							{errorMessage ? (
								<p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
									{errorMessage}
								</p>
							) : null}

							<Button type="submit" className="w-full" disabled={submitting}>
								{submitting ? "Signing in..." : "Sign in"}
							</Button>
						</Form>

						<div className="border-t border-border/70 pt-5">
							<div className="flex items-start gap-3">
								<div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
									<HugeiconsIcon icon={UserAdd01Icon} strokeWidth={2} className="size-5" />
								</div>
								<div className="min-w-0 flex-1">
									<p className="font-semibold text-foreground">New to Platform</p>
									<p className="mt-1 text-sm leading-relaxed text-muted-foreground">Create your profile and start your application.</p>
								</div>
							</div>
							<div className="mt-4 space-y-1.5">
								<Label htmlFor="sign-in-service">Choose a service</Label>
								<NativeSelect
									id="sign-in-service"
									className="w-full"
									value={selectedService}
									disabled={servicesPending || applyableServices.length === 0}
									onChange={(event) => setPickedService(event.target.value)}
								>
									<NativeSelectOption value="">
										{servicesPending ? "Loading services…" : applyableServices.length ? "Select a service" : "No services are open right now"}
									</NativeSelectOption>
									{applyableServices.map((service) => (
										<NativeSelectOption key={service.slug} value={service.slug}>{service.name}</NativeSelectOption>
									))}
								</NativeSelect>
							</div>
							<Button
								type="button"
								variant="secondary"
								className="mt-3 w-full justify-between"
								disabled={!selectedService}
								onClick={() => void navigate({ to: "/$service/onboarding", params: { service: selectedService } })}
							>
								Create your account
								<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
							</Button>
						</div>
					</CardContent>
				</Card>
			</section>
		</main>
	);
}
