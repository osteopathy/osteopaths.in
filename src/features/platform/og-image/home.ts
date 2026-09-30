import { initWasm, Resvg } from "@resvg/resvg-wasm";
// `?arraybuffer` inlines the font's raw bytes into the bundle at build time
// (Vite's built-in binary-import convention) - not a runtime `fetch`, which
// would need Workers' static-assets binding rather than the global `fetch`.
// @ts-expect-error - no type declaration for a raw .woff2?arraybuffer import
import INTER_VARIABLE_FONT_BUFFER from "./assets/inter-variable.woff2?arraybuffer";

export const HOME_OG_CACHE_CONTROL = "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400";

const interFontBuffer = new Uint8Array(INTER_VARIABLE_FONT_BUFFER as ArrayBuffer);

// resvg-wasm has to be initialized once per isolate before `Resvg` can be
// constructed. Loaded with a dynamic import, lazily inside this function,
// rather than a static top-level one: `routeTree.gen.ts` (and anything that
// imports it, such as this route's own registration and vitest's route
// tests) would otherwise pull in the compiled .wasm module just by
// importing the route, which only Cloudflare's Vite plugin - not vitest's
// plain Node environment - knows how to resolve. This way it only loads
// when an actual request calls this function. `wasmReady` guards against
// re-initializing on every call and against two concurrent first requests
// racing to init it twice.
let wasmReady: Promise<void> | null = null;
function ensureWasmReady() {
	wasmReady ??= (async () => {
		const wasmModule = await import("@resvg/resvg-wasm/index_bg.wasm");
		await initWasm(wasmModule.default);
	})();
	return wasmReady;
}

// The Workers runtime has no OS font store, so resvg can't fall back to
// "system fonts" the way it would locally - every family the SVG names has
// to be mapped onto a font we actually ship. Inter is already vendored for
// the app itself (`@fontsource-variable/inter`), so it's reused here rather
// than bundling a second font just for this image.
function homeOgSvg() {
	return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
		<rect width="1200" height="630" fill="#f5f7ef"/>
		<rect width="22" height="630" fill="#d9e879"/>
		<rect x="1010" y="608" width="190" height="22" fill="#2f8068"/>
		<text x="82" y="100" fill="#2f8068" font-family="Inter, sans-serif" font-size="24" font-weight="700" letter-spacing="3">CAREPATH</text>
		<text x="82" y="228" font-family="Inter, serif" font-size="66" font-weight="700"><tspan fill="#193b35">Find the right </tspan><tspan fill="#2f8068" font-style="italic">care</tspan></text>
		<text x="82" y="303" fill="#193b35" font-family="Inter, serif" font-size="66" font-weight="700">for you.</text>
		<text x="82" y="450" fill="#4f6d63" font-family="Inter, sans-serif" font-size="28" font-weight="600">One directory across every kind of care.</text>
		<text x="82" y="495" fill="#193b35" font-family="Inter, sans-serif" font-size="22" font-weight="600">Osteopathy &#183; Physiotherapy &#183; Naturopathy &#183; Craniosacral therapy &#183; Acupuncture &amp; Gua Sha</text>
		<text x="1105" y="623" text-anchor="middle" fill="#f5f7ef" font-family="Inter, sans-serif" font-size="16" font-weight="700" letter-spacing="1">CAREPATH</text>
	</svg>`;
}

/**
 * Renders the home hub's share image as a PNG `Response`, ready to return
 * from a route handler. PNG, not SVG: most link-preview crawlers (WhatsApp,
 * iMessage, Slack, LinkedIn, Facebook) don't render SVG for `og:image` and
 * simply show no preview at all, which is what the per-username generator
 * (`api/og/$username`) still does today - that one is unchanged here.
 */
export async function createHomeOgImageResponse() {
	await ensureWasmReady();

	const png = new Resvg(homeOgSvg(), {
		background: "#f5f7ef",
		font: {
			fontBuffers: [interFontBuffer],
			defaultFontFamily: "Inter",
			sansSerifFamily: "Inter",
			serifFamily: "Inter",
			loadSystemFonts: false
		}
	})
		.render()
		.asPng();

	return new Response(png as unknown as BodyInit, {
		headers: {
			"Cache-Control": HOME_OG_CACHE_CONTROL,
			"Content-Type": "image/png",
			"Content-Length": String(png.byteLength)
		}
	});
}
