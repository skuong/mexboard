import { useVirtualizer } from '@tanstack/react-virtual';
import { type ReactNode, useEffect, useRef } from 'react';
import { useGridColumns } from '@/features/icons/hooks/use-grid-columns';

type IconGridProps<Icon> = {
	icons: readonly Icon[];
	getKey: (icon: Icon) => string;
	renderIcon: (icon: Icon) => ReactNode;
	emptyMessage: string;
	minCellWidth: number;
	gap: number;
	/** Height of a row for a given cell width; square cells when left out. */
	getRowHeight?: (cellWidth: number) => number;
};

/**
 * A scrolling grid of icon cells that only renders the rows on screen, so
 * thousands of icons cost no more memory than a screenful.
 */
export function IconGrid<Icon>(props: IconGridProps<Icon>) {
	const { icons, getKey, renderIcon, emptyMessage, minCellWidth, gap } = props;
	const scrollContainerRef = useRef<HTMLDivElement>(null);
	const cellsRef = useRef<HTMLDivElement>(null);
	const { columnCount, cellWidth } = useGridColumns(cellsRef, minCellWidth, gap);
	const rowHeight = props.getRowHeight?.(cellWidth) ?? cellWidth;

	const rowVirtualizer = useVirtualizer({
		count: Math.ceil(icons.length / columnCount),
		getScrollElement: () => scrollContainerRef.current,
		estimateSize: () => rowHeight + gap,
		overscan: 4,
	});

	// biome-ignore lint/correctness/useExhaustiveDependencies: row heights depend on rowHeight, so re-measure when it changes.
	useEffect(() => {
		rowVirtualizer.measure();
	}, [rowHeight, rowVirtualizer]);

	// A new search starts at the top of the results.
	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll back up whenever the list of icons changes.
	useEffect(() => {
		scrollContainerRef.current?.scrollTo({ top: 0 });
	}, [icons]);

	return (
		<div ref={scrollContainerRef} className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
			<div ref={cellsRef}>
				{icons.length === 0 ? (
					<div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
						{emptyMessage}
					</div>
				) : (
					<div className="relative w-full" style={{ height: rowVirtualizer.getTotalSize() }}>
						{rowVirtualizer.getVirtualItems().map((row) => (
							<ul
								key={row.key}
								className="absolute left-0 top-0 grid w-full"
								style={{
									height: rowHeight,
									transform: `translateY(${row.start}px)`,
									gap,
									gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
								}}
							>
								{icons.slice(row.index * columnCount, (row.index + 1) * columnCount).map((icon) => (
									<li key={getKey(icon)} className="size-full min-w-0">
										{renderIcon(icon)}
									</li>
								))}
							</ul>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
