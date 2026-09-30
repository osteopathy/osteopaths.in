import { createFileRoute } from "@tanstack/react-router";

const CACHE_CONTROL = "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400";

export const Route = createFileRoute("/api/og/home")({
	server: {
		handlers: {
			GET: () => {
				const svg = createHomeOgSvg();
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

// Static (no DB lookup) share image for the home hub, in the same style as
// the per-profile generator (`api/og/$username`): same 1200x630 canvas and
// brand tokens, so a share card looks consistent whichever page it came
// from. Kept static, unlike the per-profile one, since the home page isn't
// tied to one entity that could go stale.
function createHomeOgSvg() {
	return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
		<rect width="1200" height="630" fill="#f5f7ef"/>
		<rect width="22" height="630" fill="#d9e879"/>
		<rect x="1010" y="608" width="190" height="22" fill="#2f8068"/>
		<text x="82" y="100" fill="#2f8068" font-family="Arial, sans-serif" font-size="24" font-weight="700" letter-spacing="3">CAREPATH</text>
		<text x="82" y="228" font-family="Georgia, 'Times New Roman', serif" font-size="66" font-weight="700"><tspan fill="#193b35">Find the right </tspan><tspan fill="#2f8068" font-style="italic">care</tspan></text>
		<text x="82" y="303" fill="#193b35" font-family="Georgia, 'Times New Roman', serif" font-size="66" font-weight="700">for you.</text>
		<text x="82" y="450" fill="#4f6d63" font-family="Arial, sans-serif" font-size="28" font-weight="600">One directory across every kind of care.</text>
		<text x="82" y="495" fill="#193b35" font-family="Arial, sans-serif" font-size="22" font-weight="600">Osteopathy &#183; Physiotherapy &#183; Naturopathy &#183; Craniosacral therapy &#183; Acupuncture &amp; Gua Sha</text>
		<text x="1105" y="623" text-anchor="middle" fill="#f5f7ef" font-family="Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="1">CAREPATH</text>
	</svg>`;
}
