import { describe, expect, it } from "vitest";
import { selectPublicSocialLinks } from "./public-social-links";

describe("selectPublicSocialLinks", () => {
	it("returns only supported social links in persisted order", () => {
		expect(
			selectPublicSocialLinks([
				{ platform: "facebook", url: "https://facebook.com/clinic" },
				{ platform: "website", url: "https://clinic.example" },
				{ platform: "instagram", url: "https://instagram.com/clinic" },
				{ platform: "linkedin", url: "https://linkedin.com/company/clinic" },
			]),
		).toEqual([
			{ platform: "facebook", url: "https://facebook.com/clinic" },
			{ platform: "instagram", url: "https://instagram.com/clinic" },
			{ platform: "linkedin", url: "https://linkedin.com/company/clinic" },
		]);
	});

	it("omits unsupported protocols and blank URLs", () => {
		expect(
			selectPublicSocialLinks([
				{ platform: "instagram", url: "javascript:alert(1)" },
				{ platform: "facebook", url: "   " },
				{ platform: "linkedin", url: "https://linkedin.com/company/clinic" },
			]),
		).toEqual([{ platform: "linkedin", url: "https://linkedin.com/company/clinic" }]);
	});
});
