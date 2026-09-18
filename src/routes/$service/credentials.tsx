import { createFileRoute } from "@tanstack/react-router";
import { CredentialsPage } from "#/features/provider-app/profile-settings/credentials-page";

export const Route = createFileRoute("/$service/credentials")({
	component: CredentialsPage,
});
