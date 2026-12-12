import { useVirtualizer } from '@tanstack/react-virtual';
import { type ReactNode, useEffect, useRef, useState } from 'react';

const MIN_CELL_SIZE = 48;
const CELL_GAP = 6;
const HORIZONTAL_PADDING = 32;

type IconGridProps<Icon> = {
	icons: readonly Icon[];
	getKey: (icon: Icon) => string;
	renderIcon: (icon: Icon) => ReactNode;
	emptyMessage: string;
};

/**
 * A scrolling grid of square icon cells that only renders the rows on
 * screen, so thousands of icons cost no more memory than a screenful.
 */
export function IconGrid<Icon>({ icons, getKey, renderIcon, emptyMessage }: IconGridProps<Icon>) {
	const scrollContainerRef = useRef<HTMLDivElement>(null);
	const { columnCount, cellSize } = useGridLayout(scrollContainerRef);
	const rowCount = Math.ceil(icons.length / columnCount);

	const rowVirtualizer = useVirtualizer({
		count: rowCount,
		getScrollElement: () => scrollContainerRef.current,
		estimateSize: () => cellSize + CELL_GAP,
		overscan: 4,
	});

	// biome-ignore lint/correctness/useExhaustiveDependencies: row heights depend on cellSize, so re-measure when it changes.
	useEffect(() => {
		rowVirtualizer.measure();
	}, [cellSize, rowVirtualizer]);

	// A new search starts at the top of the results.
	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll back up whenever the list of icons changes.
	useEffect(() => {
		scrollContainerRef.current?.scrollTo({ top: 0 });
	}, [icons]);

	return (
		<div ref={scrollContainerRef} className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
			{icons.length === 0 ? (
				<div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
					{emptyMessage}
				</div>
			) : (
				<div className="relative w-full" style={{ height: rowVirtualizer.getTotalSize() }}>
					{rowVirtualizer.getVirtualItems().map((row) => {
						const rowIcons = icons.slice(row.index * columnCount, (row.index + 1) * columnCount);
						return (
							<ul
								key={row.key}
								className="absolute left-0 top-0 grid w-full"
								style={{
									height: cellSize,
									transform: `translateY(${row.start}px)`,
									gap: CELL_GAP,
									gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
								}}
							>
								{rowIcons.map((icon) => (
									<li key={getKey(icon)} className="size-full">
										{renderIcon(icon)}
									</li>
								))}
							</ul>
						);
					})}
				</div>
			)}
		</div>
	);
}

/** Fits as many cells of at least MIN_CELL_SIZE as the width allows, then stretches them to fill it. */
function useGridLayout(containerRef: React.RefObject<HTMLDivElement | null>) {
	const [availableWidth, setAvailableWidth] = useState(0);

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		const resizeObserver = new ResizeObserver(() => {
			setAvailableWidth(Math.max(0, container.clientWidth - HORIZONTAL_PADDING));
		});
		resizeObserver.observe(container);
		return () => resizeObserver.disconnect();
	}, [containerRef]);

	const columnCount = Math.max(
		1,
		Math.floor((availableWidth + CELL_GAP) / (MIN_CELL_SIZE + CELL_GAP)),
	);
	const cellSize =
		availableWidth > 0
			? (availableWidth - CELL_GAP * (columnCount - 1)) / columnCount
			: MIN_CELL_SIZE;

	return { columnCount, cellSize };
}
