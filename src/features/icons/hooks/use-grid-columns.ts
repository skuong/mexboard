import { type RefObject, useEffect, useState } from 'react';

type GridColumns = { columnCount: number; cellWidth: number };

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
