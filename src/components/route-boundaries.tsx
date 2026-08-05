import type { ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "#/components/ui/button";

type RoutePendingBoundaryProps = {
	label?: string;
};

export function RoutePendingBoundary({
	label = "Loading page",
}: RoutePendingBoundaryProps) {
	return (
		<main
			className="flex min-h-svh items-center justify-center p-6"
			aria-busy="true"
			aria-live="polite"
		>
			<div className="flex items-center gap-3 text-sm text-muted-foreground">
				<div
					className="size-3 animate-pulse rounded-full bg-primary"
					aria-hidden="true"
				/>
				<span>{label}...</span>
			</div>
		</main>
	);
}

type RouteErrorBoundaryProps = ErrorComponentProps & {
	label?: string;
};

export function RouteErrorBoundary({
	error,
	reset,
	label = "This page could not be loaded",
}: RouteErrorBoundaryProps) {
	const message =
		error instanceof Error && error.message
			? error.message
			: "Please try again. If the problem continues, return to the previous page.";

	return (
		<main className="flex min-h-svh items-center justify-center p-6">
			<section
				className="w-full max-w-md rounded-2xl border border-destructive/30 bg-card p-6 text-center shadow-sm"
				role="alert"
				aria-live="assertive"
			>
				<h1 className="text-lg font-semibold">{label}</h1>
				<p className="mt-2 text-sm text-muted-foreground">{message}</p>
				<Button className="mt-5" type="button" onClick={reset}>
					Try again
				</Button>
			</section>
		</main>
	);
}
