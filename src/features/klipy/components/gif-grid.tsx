import { useEffect, useRef } from 'react';
import type { Gif } from '@/bindings';
import { GifCell } from '@/features/klipy/components/gif-cell';
import { useActiveGif } from '@/features/klipy/hooks/use-active-gif';
import { GAP, useGifColumns } from '@/features/klipy/hooks/use-gif-columns';
import { SHORTCUT_COUNT } from '@/features/klipy/hooks/use-gif-shortcuts';
import { useIsWindowFocused } from '@/hooks/use-is-window-focused';
import { cn } from '@/utils/cn';

/** Start loading the next page once this few GIFs are left below the visible area. */
const LOAD_MORE_WITHIN = 9;

type GifGridProps = {
	gifs: Gif[];
	hasNextPage: boolean;
	isFetchingNextPage: boolean;
	/** The last search's GIFs, shown faded until the new search's arrive. */
	isShowingPreviousResults: boolean;
	onLoadMore: () => void;
	onPick: (gif: Gif) => void;
	pastingSlug: string | null;
	showShortcutNumbers: boolean;
};

/**
 * The GIF grid. Only the cells near the visible area exist in the page, every
 * cell shows a still picture, and only the one pointed at plays. While the
 * window is hidden, no cells are rendered at all.
 */
export function GifGrid({
	gifs,
	hasNextPage,
	isFetchingNextPage,
	isShowingPreviousResults,
	onLoadMore,
	onPick,
	pastingSlug,
	showShortcutNumbers,
}: GifGridProps) {
	const scrollRef = useRef<HTMLDivElement>(null);
	const { virtualizer, columnWidth } = useGifColumns(scrollRef, gifs);
	const { activeSlug, changeActiveGif } = useActiveGif();
	const isWindowFocused = useIsWindowFocused();

	const virtualItems = isWindowFocused && columnWidth > 0 ? virtualizer.getVirtualItems() : [];
	// The visible range, not the rendered one: overscan alone shouldn't load the next page.
	const lastVisibleIndex = virtualItems.length > 0 ? (virtualizer.range?.endIndex ?? -1) : -1;

	useEffect(() => {
		const isNearEnd = lastVisibleIndex >= gifs.length - LOAD_MORE_WITHIN;
		if (isNearEnd && hasNextPage && !isFetchingNextPage) onLoadMore();
	}, [lastVisibleIndex, gifs.length, hasNextPage, isFetchingNextPage, onLoadMore]);

	return (
		<div
			ref={scrollRef}
			aria-busy={isShowingPreviousResults}
			className={cn(
				'min-h-0 flex-1 overflow-y-auto px-4 pb-2 transition-opacity',
				isShowingPreviousResults && 'opacity-50',
			)}
		>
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
								onActiveChange={changeActiveGif}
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
