import { and, eq, ne } from "drizzle-orm";
import { createFileRoute } from "@tanstack/react-router";
import { db } from "#/db";
import { serviceProviderTable, serviceTable, userTable } from "#/db/schema";

const CACHE_CONTROL = "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400";

export const Route = createFileRoute("/api/og/$username")({
	server: {
		handlers: {
			GET: async ({ params }) => {
				const username = params.username.trim();
				const provider = await db
					.select({
						username: serviceProviderTable.username,
						displayName: userTable.name,
						placeName: serviceProviderTable.placeName,
						street: serviceProviderTable.street,
						city: serviceProviderTable.city,
						state: serviceProviderTable.state,
						country: serviceProviderTable.country
					})
					.from(serviceProviderTable)
					.innerJoin(serviceTable, eq(serviceProviderTable.serviceId, serviceTable.id))
					.innerJoin(userTable, eq(serviceProviderTable.userId, userTable.id))
					.where(
						and(
							eq(serviceProviderTable.username, username),
							eq(serviceProviderTable.status, "active"),
							ne(serviceProviderTable.visibilityType, "private"),
							eq(serviceTable.slug, "osteopathy")
						)
					)
					.limit(1);

				const profile = provider[0];
				if (!profile) {
					return new Response("Profile not found", {
						status: 404,
						headers: { "Cache-Control": "public, max-age=300" }
					});
				}

				const displayName = profile.displayName.trim() || profile.username;
				const location = [profile.city, profile.state, profile.country].filter(Boolean).join(", ");
				const address = [profile.street, profile.city, profile.state, profile.country].filter(Boolean).join(", ");
				const svg = createOgSvg({
					displayName,
					username: profile.username,
					placeName: profile.placeName,
					location,
					address,
				});

				return new Response(svg, {
					headers: {
						"Cache-Control": CACHE_CONTROL,
						"Content-Type": "image/svg+xml; charset=utf-8",
						"Content-Length": String(new TextEncoder().encode(svg).byteLength)
					}
				});
			}
		}
	}
});

function createOgSvg({
	displayName,
	username,
	placeName,
	location,
	address,
}: {
	displayName: string;
	username: string;
	placeName: string | null;
	location: string;
	address: string;
}) {
	const subtitle = placeName || "Public osteopathic profile";
	const locationLine = location || "Location available on request";
	const addressLine = address && address !== location ? address : "";

	return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
		<rect width="1200" height="630" fill="#f5f7ef"/>
		<rect width="22" height="630" fill="#d9e879"/>
		<rect x="1010" y="608" width="190" height="22" fill="#2f8068"/>
		<text x="82" y="100" fill="#2f8068" font-family="Arial, sans-serif" font-size="24" font-weight="700" letter-spacing="3">OSTEOPATHS.IN</text>
		<text x="82" y="220" fill="#193b35" font-family="Arial, sans-serif" font-size="64" font-weight="700">${escapeSvg(displayName)}</text>
		<text x="82" y="275" fill="#2f8068" font-family="Arial, sans-serif" font-size="30" font-weight="600">${escapeSvg(subtitle)}</text>
		<text x="82" y="450" fill="#4f6d63" font-family="Arial, sans-serif" font-size="22" font-weight="700">PUBLIC OSTEOPATHIC PROFILE</text>
		<text x="82" y="495" fill="#193b35" font-family="Arial, sans-serif" font-size="28" font-weight="600">${escapeSvg(locationLine)}</text>
		${addressLine ? `<text x="82" y="532" fill="#4f6d63" font-family="Arial, sans-serif" font-size="20">${escapeSvg(addressLine)}</text>` : ""}
		<text x="1010" y="540" text-anchor="middle" fill="#f5f7ef" font-family="Arial, sans-serif" font-size="22" font-weight="700">@${escapeSvg(username)}</text>
	</svg>`;
}

function escapeSvg(value: string) {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&apos;");
}
