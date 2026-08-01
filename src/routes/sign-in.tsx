import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { authClient } from "#/lib/auth-client";
import { Button } from "#/components/ui/button";
import Form from "#/components/form";
import type { FieldRecord, FlattenInferFieldValue } from "#/components/form/config";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card";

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
		label: "Password",
		required: true,
		minLength: 8,
		validateOn: ["blur", "submit"]
	}
} as const satisfies FieldRecord;

type SignInValues = FlattenInferFieldValue<typeof signInFields>;

function SignInPage() {
	const navigate = useNavigate();
	const { data: session, isPending: sessionPending } = authClient.useSession();
	const [submitting, setSubmitting] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	useEffect(() => {
		if (!sessionPending && session?.user) {
			void navigate({ to: "/osteopathy" });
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

			await navigate({ to: "/osteopathy" });
		} catch (error) {
			setErrorMessage(error instanceof Error ? error.message : "Unable to sign in.");
		} finally {
			setSubmitting(false);
		}
	}

	return (
		<main className="page-wrap px-4 pb-12 pt-10">
			<section className="mx-auto max-w-md">
				<Card className="ring-1 ring-border/70">
					<CardHeader>
						<CardTitle>Sign in</CardTitle>
						<CardDescription>
							Create an account through <Link className="text-green-600 " to="/osteopathy/onboarding">osteopathy onboarding</Link>.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<Form fields={signInFields} onSubmit={handleSubmit} className="space-y-4">
							{errorMessage ? (
								<p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
									{errorMessage}
								</p>
							) : null}

							<Button type="submit" className="w-full" disabled={submitting}>
								{submitting ? "Signing in..." : "Sign in"}
							</Button>
						</Form>
					</CardContent>
				</Card>
			</section>
		</main>
	);
}
