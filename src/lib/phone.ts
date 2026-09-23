/**
 * Strips everything but digits. Used both to normalize what gets stored/submitted
 * for phone sign-in (so the same real number always produces the same string,
 * keeping storage, the unique index, and better-auth's exact-string lookup all in
 * sync) and to compare MSG91's confirmed phone against a submitted one.
 */
export function normalizePhoneDigits(value: string): string {
	return value.replace(/\D/g, "");
}
