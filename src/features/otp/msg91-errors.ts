/** What MSG91's widget hands a failure callback: an Error, a string, or its API response ({ code, message, data }). */
export type Msg91Failure = { message: string | null; code: number | null };

/** MSG91's code for "too many wrong codes" and "already verified": no more verify or resend attempts on this request. */
const VERIFY_LIMIT_CODE = 704;

export function describeMsg91Failure(error: unknown): Msg91Failure {
	if (typeof error === "string") return { message: error || null, code: null };
	if (error instanceof Error) return { message: error.message || null, code: null };
	if (!error || typeof error !== "object") return { message: null, code: null };

	const response = error as { message?: unknown; code?: unknown; data?: { message?: unknown; code?: unknown } };
	const message = [response.message, response.data?.message].find((value): value is string => typeof value === "string" && value.length > 0) ?? null;
	const rawCode = response.code ?? response.data?.code;
	const code = rawCode === undefined || rawCode === null || rawCode === "" || Number.isNaN(Number(rawCode)) ? null : Number(rawCode);
	return { message, code };
}

/** True when MSG91 will no longer accept codes for this request, so the person has to ask for a new one. */
export function isVerifyLimitReached(failure: Msg91Failure) {
	return failure.code === VERIFY_LIMIT_CODE || /limit|too many|attempts? (?:exceeded|reached)/i.test(failure.message ?? "");
}
