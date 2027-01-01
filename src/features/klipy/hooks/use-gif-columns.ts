import { useVirtualizer } from '@tanstack/react-virtual';
import { type RefObject, useLayoutEffect } from 'react';
import type { Gif } from '@/bindings';
import { gifCellHeight } from '@/features/klipy/utils/gif-cell-height';
import { useElementWidth } from '@/hooks/use-element-width';

const COLUMN_COUNT = 3;
export const GAP = 8;
const OVERSCAN_ROWS = 2;

export function useGifColumns(scrollRef: RefObject<HTMLDivElement | null>, gifs: Gif[]) {
	const columnsWidth = useElementWidth(scrollRef);
	const columnWidth = Math.max(0, (columnsWidth - GAP * (COLUMN_COUNT - 1)) / COLUMN_COUNT);

	const virtualizer = useVirtualizer({
		count: gifs.length,
		getScrollElement: () => scrollRef.current,
		estimateSize: (index) => gifCellHeight(gifs[index], columnWidth),
		getItemKey: (index) => gifs[index].slug,
		lanes: COLUMN_COUNT,
		gap: GAP,
		overscan: OVERSCAN_ROWS,
	});

	useLayoutEffect(() => {
		if (columnWidth > 0) virtualizer.measure();
	}, [virtualizer, columnWidth]);

	return { virtualizer, columnWidth };
}
