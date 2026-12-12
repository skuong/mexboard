import type { ReactNode } from 'react';

type RecentIconsRowProps<Icon> = {
	icons: readonly Icon[];
	getKey: (icon: Icon) => string;
	renderIcon: (icon: Icon) => ReactNode;
};

/** A single row of the icons used most recently, shown above the grid. */
export function RecentIconsRow<Icon>({ icons, getKey, renderIcon }: RecentIconsRowProps<Icon>) {
	if (icons.length === 0) return null;

	return (
		<section className="px-4 pb-2" aria-label="Recently used">
			<h2 className="mb-1.5 px-0.5 text-[11px] font-medium text-muted-foreground">Recently used</h2>
			<ul className="flex gap-1.5 overflow-x-auto">
				{icons.map((icon) => (
					<li key={getKey(icon)} className="size-10 shrink-0">
						{renderIcon(icon)}
					</li>
				))}
			</ul>
		</section>
	);
}
