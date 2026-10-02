import { describe, expect, it } from "vitest";
import { firstUploadUrl, reorderIds, validateSocialLink, validateTestimonial } from "./validation";

describe("validateTestimonial", () => {
	it("accepts a written testimonial with a message and a video testimonial with a video", () => {
		expect(validateTestimonial({ kind: "text", patientName: "Anjali Mehta", message: "Life changing." })).toBeNull();
		expect(validateTestimonial({ kind: "video", patientName: "Anjali Mehta", videoUrl: "https://utfs.io/f/abc" })).toBeNull();
	});

	it("rejects a missing name, message or video", () => {
		expect(validateTestimonial({ kind: "text", patientName: " ", message: "x" })).toMatch(/name/);
		expect(validateTestimonial({ kind: "text", patientName: "Anjali", message: "" })).toMatch(/said/);
		expect(validateTestimonial({ kind: "video", patientName: "Anjali", videoUrl: "" })).toMatch(/video/);
	});

	it("rejects links that are not http(s)", () => {
		expect(validateTestimonial({ kind: "video", patientName: "Anjali", videoUrl: "javascript:alert(1)" })).toMatch(/not valid/);
		expect(validateTestimonial({ kind: "text", patientName: "Anjali", message: "x", patientPhoto: "ftp://x" })).toMatch(/photo/);
	});
});

describe("validateSocialLink", () => {
	it("accepts the three platforms the public profile shows", () => {
		for (const platform of ["instagram", "facebook", "linkedin"]) {
			expect(validateSocialLink({ platform, url: "https://example.com/me" })).toBeNull();
		}
	});

	it("rejects platforms that are never shown, and unsafe links", () => {
		expect(validateSocialLink({ platform: "tiktok", url: "https://example.com" })).toMatch(/Instagram/);
		expect(validateSocialLink({ platform: "instagram", url: "javascript:alert(1)" })).toMatch(/https/);
		expect(validateSocialLink({ platform: "instagram", url: "instagram.com/me" })).toMatch(/https/);
	});
});

describe("reorderIds", () => {
	it("moves one place and stops at the ends", () => {
		expect(reorderIds(["a", "b", "c"], "b", "up")).toEqual(["b", "a", "c"]);
		expect(reorderIds(["a", "b", "c"], "b", "down")).toEqual(["a", "c", "b"]);
		expect(reorderIds(["a", "b", "c"], "a", "up")).toEqual(["a", "b", "c"]);
		expect(reorderIds(["a", "b", "c"], "c", "down")).toEqual(["a", "b", "c"]);
		expect(reorderIds(["a", "b"], "zzz", "up")).toEqual(["a", "b"]);
	});
});

describe("firstUploadUrl", () => {
	it("reads a plain URL, an upload object or a list of them", () => {
		expect(firstUploadUrl(" https://a/b ")).toBe("https://a/b");
		expect(firstUploadUrl({ url: "https://a/b" })).toBe("https://a/b");
		expect(firstUploadUrl([{ ufsUrl: "https://a/c" }, { url: "https://a/d" }])).toBe("https://a/c");
	});

	it("returns an empty string for nothing", () => {
		expect(firstUploadUrl(undefined)).toBe("");
		expect(firstUploadUrl([])).toBe("");
		expect(firstUploadUrl({})).toBe("");
	});
});
