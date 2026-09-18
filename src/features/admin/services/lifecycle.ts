import type { ServiceAuditAction, ServiceStatus } from "#/db/schema";

/**
 * Admin-triggered lifecycle transitions. `activate` covers both the first
 * `draft -> active` move and reversing a `retired`/`deactivated` Service
 * back to `active` — the audit trail distinguishes the two via `auditAction`
 * below ("activate" the first time, "reactivate" thereafter).
 */
export const lifecycleActions = ["activate", "retire", "deactivate"] as const;
export type LifecycleAction = (typeof lifecycleActions)[number];

const ALLOWED_FROM: Record<LifecycleAction, readonly ServiceStatus[]> = {
	activate: ["draft", "retired", "deactivated"],
	retire: ["active"],
	// A draft Service was never public — there's nothing to unlist, and a
	// draft with zero providers/applications should be hard-deleted instead.
	deactivate: ["active", "retired"],
};

const TARGET_STATUS: Record<LifecycleAction, ServiceStatus> = {
	activate: "active",
	retire: "retired",
	deactivate: "deactivated",
};

/** Actions whose audit row must carry a non-empty `reason` — anything that
 * takes a Service out of `active` circulation, or removes it entirely. */
export const HIGH_IMPACT_AUDIT_ACTIONS: ReadonlySet<ServiceAuditAction> = new Set([
	"retire",
	"deactivate",
	"delete",
]);

export function requiresReason(action: ServiceAuditAction): boolean {
	return HIGH_IMPACT_AUDIT_ACTIONS.has(action);
}

export class InvalidServiceTransitionError extends Error {}

/**
 * Validates and resolves a lifecycle action against the Service's current
 * status. Throws `InvalidServiceTransitionError` when the action isn't
 * legal from that status.
 */
export function resolveTransition(
	action: LifecycleAction,
	currentStatus: ServiceStatus,
): { nextStatus: ServiceStatus; auditAction: ServiceAuditAction } {
	const allowedFrom = ALLOWED_FROM[action];
	if (!allowedFrom.includes(currentStatus)) {
		throw new InvalidServiceTransitionError(
			`Cannot ${action} a Service that is currently ${currentStatus}. Allowed from: ${allowedFrom.join(", ")}.`,
		);
	}
	const nextStatus = TARGET_STATUS[action];
	const auditAction: ServiceAuditAction =
		action === "activate" ? (currentStatus === "draft" ? "activate" : "reactivate") : action;
	return { nextStatus, auditAction };
}

/** Hard delete is only ever offered while a Service has zero providers and
 * zero onboarding applications — the instant either is nonzero, only a
 * retire/deactivate remains available. */
export function canHardDelete(providerCount: number, applicationCount: number): boolean {
	return providerCount === 0 && applicationCount === 0;
}

export function statusVariant(status: ServiceStatus): "default" | "secondary" | "outline" {
	if (status === "active") return "default";
	if (status === "draft") return "secondary";
	return "outline";
}

export function slugify(value: string): string {
	return (
		value
			.toLowerCase()
			.trim()
			.replace(/[^a-z0-9]+/g, "-")
			.replace(/^-+|-+$/g, "") || "service"
	);
}
