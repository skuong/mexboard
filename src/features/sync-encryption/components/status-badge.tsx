const DOT_COLOR = { good: 'bg-teal-400', waiting: 'bg-amber-500', off: 'bg-muted-foreground' };

/** A small pill with a colored dot, such as "On" or "Waiting". */
export function StatusBadge({
	tone,
	children,
}: {
	tone: keyof typeof DOT_COLOR;
	children: string;
}) {
	return (
		<span className="inline-flex h-5 items-center gap-1.5 rounded-full bg-muted px-2 text-xs font-medium whitespace-nowrap">
			<span className={`size-1.5 rounded-full ${DOT_COLOR[tone]}`} />
			{children}
		</span>
	);
}
