export const MSG91_VERIFY_ACCESS_TOKEN_URL = "https://control.msg91.com/api/v5/widget/verifyAccessToken";

export type Msg91WidgetConfig = {
	widgetId: string;
	tokenAuth: string;
};

/** Read at call time so credential rotations do not require a module reload. */
export function getMsg91WidgetConfig(): Msg91WidgetConfig {
	const widgetId = process.env.MSG91_WIDGET_ID;
	const tokenAuth = process.env.MSG91_TOKEN_AUTH;

	if (!widgetId || !tokenAuth) {
		throw new Error("MSG91 widget credentials are not configured");
	}

	return { widgetId, tokenAuth };
}

export type Msg91VerifiedIdentity = {
	/** The phone number MSG91 confirms this access-token was verified for. */
	phone: string;
};

type Msg91VerifyAccessTokenResponse = {
	type?: string;
	message?: string;
};

/**
 * The actual trust boundary: MSG91's widget verifies OTP entirely client-side and
 * hands the browser an access-token. A client-reported "verified" claim is
 * spoofable, so callers MUST round-trip that token through this endpoint with the
 * account's server-only authkey before trusting it for a session or a booking.
 *
 * NOTE: MSG91's public docs did not yield a confirmed request/response schema for
 * this endpoint (see ticket 03/05 on the provider-phone-otp-verification map) -
 * the shape below (`{authkey, "access-token"}` in, `{type, message}` out, phone
 * carried in `message` on success) follows MSG91's common v5 API convention but is
 * NOT verified against a live call. Confirm against the MSG91 dashboard's own
 * generated server-side integration snippet before relying on this in production.
 */
export async function verifyMsg91AccessToken(accessToken: string): Promise<Msg91VerifiedIdentity> {
	const authkey = process.env.MSG91_AUTH_KEY;
	if (!authkey) throw new Error("MSG91 server auth key is not configured");
	if (!accessToken?.trim()) throw new Error("An MSG91 access-token is required");

	const response = await fetch(MSG91_VERIFY_ACCESS_TOKEN_URL, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ authkey, "access-token": accessToken.trim() }),
	});

	const data = (await response.json().catch(() => null)) as Msg91VerifyAccessTokenResponse | null;

	if (!response.ok || data?.type !== "success" || !data.message) {
		throw new Error(data?.message || "MSG91 could not verify this access-token");
	}

	return { phone: data.message };
}

/** Strips everything but digits, so phone comparisons tolerate `+`/spacing/country-code formatting differences. */
export function normalizePhoneDigits(value: string): string {
	return value.replace(/\D/g, "");
}
