import satori from "satori";
import interFont from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?inline";
import { and, eq } from "drizzle-orm";
import { createFileRoute } from "@tanstack/react-router";
import { db } from "#/db";
import { serviceProviderTable, serviceTable, userTable } from "#/db/schema";

const CACHE_CONTROL = "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400";
const WIDTH = 1200;
const HEIGHT = 630;
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

export const Route = createFileRoute("/api/og/$username")({
	server: {
		handlers: {
			GET: async ({ params }) => {
				const username = params.username.trim();
				const provider = await db
					.select({
						username: serviceProviderTable.username,
						displayName: userTable.name,
						profilePhotoUrl: serviceProviderTable.profilePhotoUrl,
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
							eq(serviceProviderTable.isPublic, true),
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
				const photo = await loadPhoto(profile.profilePhotoUrl);
				const svg = await satori(
					<div
						style={{
							width: "100%",
							height: "100%",
							display: "flex",
							flexDirection: "column",
							padding: "64px",
							background: "#f5f7ef",
							color: "#193b35",
							fontFamily: "Inter",
							position: "relative"
						}}
					>
						<div style={{ position: "absolute", top: 0, left: 0, width: 22, height: "100%", background: "#d9e879" }} />
						<div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
							<div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 760 }}>
								<div style={{ display: "flex", alignItems: "center", gap: 12, color: "#2f8068", fontSize: 24, fontWeight: 700, letterSpacing: 3 }}>
									<span style={{ width: 18, height: 18, borderRadius: 999, background: "#2f8068" }} />
									<span>OSTEOPATHS.IN</span>
								</div>
								<div style={{ fontSize: 64, lineHeight: 1.05, fontWeight: 800, letterSpacing: -2 }}>{displayName}</div>
								{profile.placeName ? <div style={{ fontSize: 30, fontWeight: 600, color: "#2f8068" }}>{profile.placeName}</div> : null}
							</div>
							{photo ? (
								<img src={photo} width="190" height="190" style={{ borderRadius: 28, objectFit: "cover" }} />
							) : (
								<div style={{ width: 190, height: 190, borderRadius: 28, background: "#8dd2ba", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, fontWeight: 800 }}>
									{initials(displayName)}
								</div>
							)}
						</div>
						<div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 32 }}>
							<div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 820 }}>
								<div style={{ fontSize: 22, fontWeight: 700, color: "#4f6d63", letterSpacing: 1 }}>PUBLIC OSTEOPATHIC PROFILE</div>
								<div style={{ fontSize: 28, fontWeight: 600 }}>{location || "Location available on request"}</div>
								{address && address !== location ? <div style={{ fontSize: 20, color: "#4f6d63" }}>{address}</div> : null}
							</div>
							<div style={{ padding: "14px 20px", borderRadius: 999, background: "#193b35", color: "#f5f7ef", fontSize: 22, fontWeight: 700 }}>@{profile.username}</div>
						</div>
						<div style={{ position: "absolute", right: 0, bottom: 0, width: 190, height: 22, background: "#2f8068" }} />
					</div>,
					{
						width: WIDTH,
						height: HEIGHT,
						fonts: [{ name: "Inter", data: fontData(interFont), weight: 400 }, { name: "Inter", data: fontData(interFont), weight: 700 }, { name: "Inter", data: fontData(interFont), weight: 800 }]
					}
				);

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

function initials(name: string) {
	return name
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase())
		.join("") || "?";
}

async function loadPhoto(url: string | null) {
	if (!url || !/^https?:\/\//i.test(url)) return null;

	try {
		const response = await fetch(url);
		const contentType = response.headers.get("content-type")?.split(";")[0] ?? "";
		const contentLength = Number(response.headers.get("content-length") ?? 0);
		if (!response.ok || !contentType.startsWith("image/") || contentLength > MAX_PHOTO_BYTES) return null;
		const bytes = new Uint8Array(await response.arrayBuffer());
		if (bytes.byteLength > MAX_PHOTO_BYTES) return null;
		let binary = "";
		for (const byte of bytes) binary += String.fromCharCode(byte);
		return `data:${contentType};base64,${btoa(binary)}`;
	} catch {
		return null;
	}
}

function fontData(value: ArrayBuffer | string) {
	if (value instanceof ArrayBuffer) return value;
	const base64 = value.replace(/^data:.*?;base64,/, "");
	const binary = atob(base64);
	const bytes = new Uint8Array(binary.length);
	for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
	return bytes.buffer;
}
