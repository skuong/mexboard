import { useVirtualizer } from '@tanstack/react-virtual';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Gif } from '@/bindings';
import { GifCell } from '@/features/klipy/components/gif-cell';
import { SHORTCUT_COUNT } from '@/features/klipy/hooks/use-gif-shortcuts';
import { gifCellHeight } from '@/features/klipy/utils/gif-cell-height';
import { useIsWindowFocused } from '@/hooks/use-is-window-focused';

const COLUMN_COUNT = 3;
/** Space between cells, in px, both across and down. */
const GAP = 8;
/** Cells rendered beyond the visible area, so a quick scroll doesn't show gaps. */
const OVERSCAN = 6;
/** Start loading the next page once this few GIFs are left below the visible area. */
const LOAD_MORE_WITHIN = 9;

type GifGridProps = {
	gifs: Gif[];
	hasNextPage: boolean;
	isFetchingNextPage: boolean;
	onLoadMore: () => void;
	onPick: (gif: Gif) => void;
	pastingSlug: string | null;
	showShortcutNumbers: boolean;
};

/**
 * GIFs in three columns, each placed under the shortest column so every GIF
 * keeps its shape.
 *
 * Only the cells near the visible area exist in the page, every cell shows a
 * still picture, and only the one pointed at plays. While the window is
 * hidden, no cells are rendered at all.
 */
export function GifGrid({
	gifs,
	hasNextPage,
	isFetchingNextPage,
	onLoadMore,
	onPick,
	pastingSlug,
	showShortcutNumbers,
}: GifGridProps) {
	const scrollRef = useRef<HTMLDivElement>(null);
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
		overscan: OVERSCAN,
	});

	// Cached sizes are for the old width once the window is resized.
	useLayoutEffect(() => {
		if (columnWidth > 0) virtualizer.measure();
	}, [virtualizer, columnWidth]);

	const isWindowFocused = useIsWindowFocused();
	const [activeSlug, setActiveSlug] = useState<string | null>(null);
	useEffect(() => {
		if (!isWindowFocused) setActiveSlug(null);
	}, [isWindowFocused]);

	const handleActiveChange = useCallback((slug: string, isActive: boolean) => {
		setActiveSlug((current) => {
			if (isActive) return slug;
			return current === slug ? null : current;
		});
	}, []);

	const virtualItems = isWindowFocused && columnWidth > 0 ? virtualizer.getVirtualItems() : [];
	const lastRenderedIndex = virtualItems[virtualItems.length - 1]?.index ?? -1;

	useEffect(() => {
		const isNearEnd = lastRenderedIndex >= gifs.length - LOAD_MORE_WITHIN;
		if (isNearEnd && hasNextPage && !isFetchingNextPage) onLoadMore();
	}, [lastRenderedIndex, gifs.length, hasNextPage, isFetchingNextPage, onLoadMore]);

	return (
		<div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 pb-2">
			<div className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
				{virtualItems.map((item) => {
					const gif = gifs[item.index];
					const isShortcut = showShortcutNumbers && item.index < SHORTCUT_COUNT;
					return (
						<div
							key={item.key}
							className="absolute top-0"
							style={{
								left: item.lane * (columnWidth + GAP),
								width: columnWidth,
								height: item.size,
								transform: `translateY(${item.start}px)`,
							}}
						>
							<GifCell
								gif={gif}
								isActive={activeSlug === gif.slug}
								isPasting={pastingSlug === gif.slug}
								shortcutNumber={isShortcut ? item.index + 1 : undefined}
								onActiveChange={handleActiveChange}
								onPick={onPick}
							/>
						</div>
					);
				})}
			</div>

			{isFetchingNextPage && (
				<div className="py-2 text-center text-sm text-muted-foreground">Loading more…</div>
			)}
		</div>
	);
}

/** The element's content width (inside its padding), kept up to date as it resizes. */
function useElementWidth(ref: React.RefObject<HTMLElement | null>) {
	const [width, setWidth] = useState(0);

	useLayoutEffect(() => {
		const element = ref.current;
		if (!element) return;
		const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
		observer.observe(element);
		return () => observer.disconnect();
	}, [ref]);

	return width;
}
