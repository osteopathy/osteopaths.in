const DEFAULT_SITE_ORIGIN = "https://wellbeing.q1b.dev";

/**
 * The public origin of this deployment, used for canonical URLs, Open Graph
 * tags, the sitemap and structured data. Set `VITE_SITE_ORIGIN` to serve the
 * same build under another domain.
 */
export const SITE_ORIGIN = (import.meta.env.VITE_SITE_ORIGIN?.trim() || DEFAULT_SITE_ORIGIN).replace(/\/+$/, "");
