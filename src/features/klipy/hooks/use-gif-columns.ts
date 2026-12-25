import { useVirtualizer } from '@tanstack/react-virtual';
import { type RefObject, useLayoutEffect } from 'react';
import type { Gif } from '@/bindings';
import { gifCellHeight } from '@/features/klipy/utils/gif-cell-height';
import { useElementWidth } from '@/hooks/use-element-width';

const COLUMN_COUNT = 3;
/** Space between cells, in px, both across and down. */
export const GAP = 8;
/**
 * Rows rendered above and below the visible area, so a quick scroll doesn't
 * show gaps. TanStack Virtual counts overscan per lane, so this is in rows.
 * Every rendered cell downloads its still, so a few rows is enough.
 */
const OVERSCAN_ROWS = 2;

/**
 * Lays GIFs out in three columns, each placed under the shortest column so
 * every GIF keeps its shape. Only the cells near the visible area are listed.
 */
export function useGifColumns(scrollRef: RefObject<HTMLDivElement | null>, gifs: Gif[]) {
	const columnsWidth = useElementWidth(scrollRef);
	const columnWidth = Math.max(0, (columnsWidth - GAP * (COLUMN_COUNT - 1)) / COLUMN_COUNT);

	const virtualizer = useVirtualizer({
		count: gifs.length,
		getScrollElement: () => scrollRef.current,
		// Sizes are known from KLIPY up front, so nothing needs measuring after render.
		estimateSize: (index) => gifCellHeight(gifs[index], columnWidth),
		getItemKey: (index) => gifs[index].slug,
		lanes: COLUMN_COUNT,
		gap: GAP,
		overscan: OVERSCAN_ROWS,
	});

	// Cached sizes are for the old width once the window is resized.
	useLayoutEffect(() => {
		if (columnWidth > 0) virtualizer.measure();
	}, [virtualizer, columnWidth]);

	return { virtualizer, columnWidth };
}
