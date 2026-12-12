import { type ReactNode, useRef } from 'react';
import { useGridColumns } from '@/features/icons/hooks/use-grid-columns';

type RecentIconsRowProps<Icon> = {
	icons: readonly Icon[];
	getKey: (icon: Icon) => string;
	renderIcon: (icon: Icon) => ReactNode;
	/** The same sizes as the grid below, so the row lines up with it. */
	minCellWidth: number;
	gap: number;
	rowHeight?: number;
};

/** One row of the icons used most recently, as many as fit across. */
export function RecentIconsRow<Icon>(props: RecentIconsRowProps<Icon>) {
	const { icons, getKey, renderIcon, minCellWidth, gap } = props;
	const rowRef = useRef<HTMLUListElement>(null);
	const { columnCount, cellWidth } = useGridColumns(rowRef, minCellWidth, gap);

	return (
		<ul
			ref={rowRef}
			aria-label="Recently used"
			className="grid px-4"
			style={{
				gap,
				height: props.rowHeight ?? cellWidth,
				gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
			}}
		>
			{icons.slice(0, columnCount).map((icon) => (
				<li key={getKey(icon)} className="size-full min-w-0">
					{renderIcon(icon)}
				</li>
			))}
		</ul>
	);
}
