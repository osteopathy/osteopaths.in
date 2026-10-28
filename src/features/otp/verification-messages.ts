/**
 * Shown when MSG91 no longer accepts the access-token from a phone check, because it expired or was
 * already used. Both screens and servers use the same text so a screen can tell this failure apart
 * from other errors and send the person back to verify again, instead of replaying a dead token.
 */
export const PHONE_VERIFICATION_EXPIRED_MESSAGE = "Your phone verification expired or was already used. Please verify your phone number again.";
