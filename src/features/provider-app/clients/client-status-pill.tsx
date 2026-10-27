import { Badge } from "#/components/ui/badge";

const CLIENT_STATUS_PILLS: Record<string, { label: string; className: string }> = {
	active: { label: "Active", className: "bg-emerald-100 text-emerald-900" },
	archived: { label: "Archived", className: "bg-slate-200 text-slate-800" },
	blocked: { label: "Blocked", className: "bg-rose-100 text-rose-900" },
};

/** A client's status as a coloured pill. */
export function ClientStatusPill({ status }: { status: string }) {
	const pill = CLIENT_STATUS_PILLS[status] ?? { label: status, className: "bg-slate-200 text-slate-800" };
	return <Badge className={`h-6 shrink-0 px-2.5 ${pill.className}`}>{pill.label}</Badge>;
}
