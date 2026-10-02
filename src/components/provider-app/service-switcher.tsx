import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { myServicesQueryOptions } from "#/features/services/my-services.query-options";
import type { MyServiceEntry } from "#/features/services/my-services.server";

/**
 * Lets a provider jump between the Services they're a provider in, check on
 * applications still in review, and opt into a new Service by starting its
 * onboarding — all from the provider app's top bar.
 */
export function ServiceSwitcher({ service, userId }: { service: string; userId: string | null }) {
	const navigate = useNavigate();
	const { data: entries = [] } = useQuery(myServicesQueryOptions(userId));

	const current = entries.find((entry) => entry.slug === service);
	const providerEntries = entries.filter((entry) => entry.membership === "provider");
	const applicationEntries = entries.filter((entry) => entry.membership === "pending" || entry.membership === "rejected");
	const availableEntries = entries.filter((entry) => entry.membership === "available");

	function go(entry: MyServiceEntry) {
		if (entry.membership === "provider") {
			void navigate({ to: "/$service/appointments", params: { service: entry.slug } });
		} else if (entry.membership === "available") {
			void navigate({ to: "/$service/onboarding", params: { service: entry.slug } });
		} else {
			void navigate({ to: "/$service/onboarding-status", params: { service: entry.slug } });
		}
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button variant="outline" size="sm" aria-label="Switch service" className="max-w-full justify-between gap-2">
						<span className="truncate">{current?.name ?? service}</span>
						<HugeiconsIcon icon={ArrowDown01Icon} aria-hidden="true" className="size-4 shrink-0" />
					</Button>
				}
			/>
			<DropdownMenuContent align="start" className="min-w-56">
				{providerEntries.length > 0 ? (
					<DropdownMenuGroup>
						<DropdownMenuLabel>Your services</DropdownMenuLabel>
						{providerEntries.map((entry) => (
							<DropdownMenuItem key={entry.id} onClick={() => go(entry)}>
								<span className="flex-1 truncate">{entry.name}</span>
								{entry.slug === service ? <HugeiconsIcon icon={Tick02Icon} aria-label="Current service" className="size-4" /> : null}
							</DropdownMenuItem>
						))}
					</DropdownMenuGroup>
				) : null}

				{applicationEntries.length > 0 ? (
					<>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<DropdownMenuLabel>Applications</DropdownMenuLabel>
							{applicationEntries.map((entry) => (
								<DropdownMenuItem key={entry.id} onClick={() => go(entry)}>
									<span className="flex-1 truncate">{entry.name}</span>
									<span className="text-xs text-muted-foreground">
										{entry.membership === "pending" ? "In review" : "Not approved"}
									</span>
								</DropdownMenuItem>
							))}
						</DropdownMenuGroup>
					</>
				) : null}

				{availableEntries.length > 0 ? (
					<>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<DropdownMenuLabel>Join another service</DropdownMenuLabel>
							{availableEntries.map((entry) => (
								<DropdownMenuItem key={entry.id} onClick={() => go(entry)}>
									<span className="flex-1 truncate">{entry.name}</span>
									<span className="text-xs text-muted-foreground">Apply</span>
								</DropdownMenuItem>
							))}
						</DropdownMenuGroup>
					</>
				) : null}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
