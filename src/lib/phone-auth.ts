const STATIC_OTP = "123456";

export function isValidAuthPhone(phoneNumber: string) {
	return /^\+\d{7,15}$/.test(phoneNumber);
}

export function verifyStaticOtp(code: string): boolean {
	if (import.meta.env.MODE === "production") {
		throw new Error("Static OTP is not available in production. Configure a real SMS gateway.");
	}
	return code === STATIC_OTP;
}

export function getTemporaryAuthEmail(phoneNumber: string) {
	return `${phoneNumber.replace(/\D/g, "")}@phone.local`;
}
