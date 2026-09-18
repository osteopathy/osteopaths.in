import { describe, expect, it } from "vitest";
import {
	InvalidServiceTransitionError,
	canHardDelete,
	requiresReason,
	resolveTransition,
	slugify,
} from "./lifecycle";

describe("resolveTransition", () => {
	it("activates a draft Service and audits it as 'activate'", () => {
		expect(resolveTransition("activate", "draft")).toEqual({ nextStatus: "active", auditAction: "activate" });
	});

	it("reverses a retired or deactivated Service back to active and audits it as 'reactivate'", () => {
		expect(resolveTransition("activate", "retired")).toEqual({ nextStatus: "active", auditAction: "reactivate" });
		expect(resolveTransition("activate", "deactivated")).toEqual({ nextStatus: "active", auditAction: "reactivate" });
	});

	it("retires an active Service", () => {
		expect(resolveTransition("retire", "active")).toEqual({ nextStatus: "retired", auditAction: "retire" });
	});

	it("rejects retiring a Service that isn't active", () => {
		expect(() => resolveTransition("retire", "draft")).toThrow(InvalidServiceTransitionError);
		expect(() => resolveTransition("retire", "retired")).toThrow(InvalidServiceTransitionError);
		expect(() => resolveTransition("retire", "deactivated")).toThrow(InvalidServiceTransitionError);
	});

	it("deactivates an active or retired Service", () => {
		expect(resolveTransition("deactivate", "active")).toEqual({ nextStatus: "deactivated", auditAction: "deactivate" });
		expect(resolveTransition("deactivate", "retired")).toEqual({ nextStatus: "deactivated", auditAction: "deactivate" });
	});

	it("rejects deactivating a draft or an already-deactivated Service", () => {
		expect(() => resolveTransition("deactivate", "draft")).toThrow(InvalidServiceTransitionError);
		expect(() => resolveTransition("deactivate", "deactivated")).toThrow(InvalidServiceTransitionError);
	});

	it("rejects activating an already-active Service", () => {
		expect(() => resolveTransition("activate", "active")).toThrow(InvalidServiceTransitionError);
	});
});

describe("requiresReason", () => {
	it("requires a reason for high-impact actions only", () => {
		expect(requiresReason("retire")).toBe(true);
		expect(requiresReason("deactivate")).toBe(true);
		expect(requiresReason("delete")).toBe(true);
		expect(requiresReason("activate")).toBe(false);
		expect(requiresReason("reactivate")).toBe(false);
		expect(requiresReason("create")).toBe(false);
		expect(requiresReason("update")).toBe(false);
	});
});

describe("canHardDelete", () => {
	it("allows hard delete only when both providers and applications are zero", () => {
		expect(canHardDelete(0, 0)).toBe(true);
	});

	it("blocks hard delete the instant either count is nonzero", () => {
		expect(canHardDelete(1, 0)).toBe(false);
		expect(canHardDelete(0, 1)).toBe(false);
		expect(canHardDelete(2, 5)).toBe(false);
	});
});

describe("slugify", () => {
	it("lowercases, trims, and hyphenates", () => {
		expect(slugify("  Photography  ")).toBe("photography");
		expect(slugify("Sports Massage & Recovery")).toBe("sports-massage-recovery");
	});

	it("falls back to a default when nothing usable remains", () => {
		expect(slugify("!!!")).toBe("service");
		expect(slugify("")).toBe("service");
	});
});
