import { createFileRoute } from "@tanstack/react-router";
import { PhoneNumberPage } from "#/features/provider-app/profile-settings/phone-number-page";

export const Route = createFileRoute("/osteopathy/phone-number")({
	component: PhoneNumberPage,
});
