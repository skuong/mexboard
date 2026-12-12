import type { LucideIcon } from 'lucide-react';

/** The icon drawn large on Lucide's 24-unit grid, like the preview on lucide.dev. */
export function LucideIconPreview({
	Component,
	strokeWidth,
}: {
	Component: LucideIcon;
	strokeWidth: number;
}) {
	return (
		<div
			className="flex size-26 shrink-0 items-center justify-center rounded-lg bg-muted/40 text-foreground ring-1 ring-border"
			style={{
				backgroundImage:
					'linear-gradient(var(--color-border) 1px, transparent 1px), linear-gradient(90deg, var(--color-border) 1px, transparent 1px)',
				backgroundSize: 'calc(100% / 12) calc(100% / 12)',
			}}
		>
			<Component className="size-16" strokeWidth={strokeWidth} aria-hidden="true" />
		</div>
	);
}
