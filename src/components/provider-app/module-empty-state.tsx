export function ModuleEmptyState({
	title,
	description,
	action,
}: {
	title: string;
	description: string;
	action?: React.ReactNode;
}) {
	return (
		<section className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border px-6 py-16 text-center">
			<h1 className="text-lg font-semibold text-foreground">{title}</h1>
			<p className="m-0 max-w-sm text-sm leading-6 text-muted-foreground">
				{description}
			</p>
			{action}
		</section>
	);
}
