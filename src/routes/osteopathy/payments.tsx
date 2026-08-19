import { createFileRoute } from "@tanstack/react-router";
import { PaymentsPage } from "#/features/provider-app/profile-settings/payments-page";

export const Route = createFileRoute("/osteopathy/payments")({
	component: PaymentsPage,
});
