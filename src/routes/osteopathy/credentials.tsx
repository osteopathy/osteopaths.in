import { createFileRoute } from "@tanstack/react-router";
import { CredentialsPage } from "#/features/provider-app/profile-settings/credentials-page";

export const Route = createFileRoute("/osteopathy/credentials")({
	component: CredentialsPage,
});
