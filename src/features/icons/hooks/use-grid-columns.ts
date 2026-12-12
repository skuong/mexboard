import { type RefObject, useEffect, useState } from 'react';

type GridColumns = { columnCount: number; cellWidth: number };

/**
 * Fits as many columns of at least `minCellWidth` as the element's content
 * width allows, then stretches them to fill it. Works out the same columns as
 * CSS `repeat(auto-fill, minmax(minCellWidth, 1fr))`.
 */
export function useGridColumns(
	containerRef: RefObject<HTMLElement | null>,
	minCellWidth: number,
	gap: number,
): GridColumns {
	const [contentWidth, setContentWidth] = useState(0);

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		const resizeObserver = new ResizeObserver(([entry]) => {
			setContentWidth(entry.contentRect.width);
		});
		resizeObserver.observe(container);
		return () => resizeObserver.disconnect();
	}, [containerRef]);

	return fitColumns(contentWidth, minCellWidth, gap);
}

export function fitColumns(contentWidth: number, minCellWidth: number, gap: number): GridColumns {
	if (contentWidth <= 0) return { columnCount: 1, cellWidth: minCellWidth };
	const columnCount = Math.max(1, Math.floor((contentWidth + gap) / (minCellWidth + gap)));
	return { columnCount, cellWidth: (contentWidth - gap * (columnCount - 1)) / columnCount };
}
