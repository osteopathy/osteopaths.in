import { createServerFn } from "@tanstack/react-start";
import { getMsg91WidgetConfig, type Msg91WidgetConfig } from "#/lib/server/msg91";

/** The widget config is public-facing (loaded into the browser) but still read server-side, per this repo's Razorpay precedent, rather than bundled via VITE_. */
export const getMsg91WidgetConfigFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<Msg91WidgetConfig> => getMsg91WidgetConfig(),
);
