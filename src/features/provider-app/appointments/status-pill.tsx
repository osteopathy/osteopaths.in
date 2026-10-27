import { Badge } from "#/components/ui/badge";
import { STATUS_PILLS } from "./appointment-list";

/** An appointment's status as a coloured pill. */
export function AppointmentStatusPill({ status }: { status: string }) {
	const pill = STATUS_PILLS[status] ?? { label: status, className: "bg-slate-200 text-slate-800" };
	return <Badge className={`h-6 shrink-0 px-2.5 ${pill.className}`}>{pill.label}</Badge>;
}
