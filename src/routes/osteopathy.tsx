import { createFileRoute } from "@tanstack/react-router";
import { ProviderAppShell } from "#/components/provider-app/provider-app-shell";

export const Route = createFileRoute("/osteopathy")({
	component: ProviderAppShell,
});
