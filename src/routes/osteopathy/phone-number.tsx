import { createFileRoute } from "@tanstack/react-router";
import { PhoneNumberPage } from "#/features/provider-app/profile-settings/phone-number-page";

export const Route = createFileRoute("/osteopathy/phone-number")({
	// Starts the DNS+TLS handshake to MSG91 as soon as this route's document is
	// sent. Harmless even when the phone is already verified and the widget
	// never actually loads - an unused preconnect is discarded cheaply.
	head: () => ({
		links: [{ rel: "preconnect", href: "https://verify.msg91.com" }],
	}),
	component: PhoneNumberPage,
});
