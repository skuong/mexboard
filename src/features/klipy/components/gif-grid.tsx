import { cn } from 'cn';
import { useEffect, useRef } from 'react';
import type { Gif } from '@/bindings';
import { GifCell } from '@/features/klipy/components/gif-cell';
import { useActiveGif } from '@/features/klipy/hooks/use-active-gif';
import { GAP, useGifColumns } from '@/features/klipy/hooks/use-gif-columns';
import { SHORTCUT_COUNT } from '@/features/klipy/hooks/use-gif-shortcuts';
import { useIsWindowFocused } from '@/hooks/use-is-window-focused';

const GIFS_LEFT_WHEN_LOADING_MORE = 9;

type GifGridProps = {
	gifs: Gif[];
	hasNextPage: boolean;
	isFetchingNextPage: boolean;
	isShowingPreviousResults: boolean;
	onLoadMore: () => void;
	onPick: (gif: Gif) => void;
	pastingSlug: string | null;
	showShortcutNumbers: boolean;
};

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
	const lastVisibleIndex = virtualItems.length > 0 ? (virtualizer.range?.endIndex ?? -1) : -1;

	useEffect(() => {
		const isNearEnd = lastVisibleIndex >= gifs.length - GIFS_LEFT_WHEN_LOADING_MORE;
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
