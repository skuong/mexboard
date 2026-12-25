import { useCallback, useState } from 'react';
import { commands, type Gif } from '@/bindings';
import { GifFeedEmpty } from '@/features/klipy/components/gif-feed-empty';
import { GifFeedError } from '@/features/klipy/components/gif-feed-error';
import { GifFeedLoading } from '@/features/klipy/components/gif-feed-loading';
import { GifGrid } from '@/features/klipy/components/gif-grid';
import { GifSearchBox } from '@/features/klipy/components/gif-search-box';
import { useGifFeed } from '@/features/klipy/hooks/use-gif-feed';
import { useGifShortcuts } from '@/features/klipy/hooks/use-gif-shortcuts';
import { useGifSearchQueryStore } from '@/features/klipy/stores/gif-search-query-store';

/** Trending and searchable GIFs from KLIPY. Picking one pastes it into the app underneath. */
export function GifTab() {
	const searchQuery = useGifSearchQueryStore((state) => state.searchQuery);
	const feed = useGifFeed(searchQuery);
	const [pastingSlug, setPastingSlug] = useState<string | null>(null);
	const [pasteError, setPasteError] = useState<string | null>(null);

	const pasteGif = useCallback(
		async (gif: Gif) => {
			if (pastingSlug) return;
			setPastingSlug(gif.slug);
			setPasteError(null);
			const result = await commands.pasteGifToOtherApp(gif);
			setPastingSlug(null);
			if (result.status === 'error') setPasteError(result.error);
		},
		[pastingSlug],
	);

	// The faded results of the last search get no numbers, so Ctrl+1 never pastes one of them.
	const shortcutGifs = feed.isShowingPreviousResults ? [] : feed.gifs;
	const { showShortcutNumbers } = useGifShortcuts(shortcutGifs, pasteGif);

	return (
		<>
			<header className="flex items-center gap-2 px-4 pb-2 pt-1">
				<GifSearchBox className="min-w-0 flex-1" />
			</header>

			{pasteError && (
				<div className="mx-4 mb-2 rounded bg-destructive px-3 py-2 text-sm text-destructive-foreground">
					Could not paste the GIF: {pasteError}
				</div>
			)}

			{feed.isLoading ? (
				<GifFeedLoading />
			) : feed.error ? (
				<GifFeedError error={feed.error} />
			) : feed.gifs.length === 0 ? (
				<GifFeedEmpty isSearching={feed.isSearching} />
			) : (
				<GifGrid
					// A new search starts at the top with a fresh layout.
					key={searchQuery.trim()}
					gifs={feed.gifs}
					hasNextPage={feed.hasNextPage}
					isFetchingNextPage={feed.isFetchingNextPage}
					isShowingPreviousResults={feed.isShowingPreviousResults}
					onLoadMore={feed.fetchNextPage}
					onPick={pasteGif}
					pastingSlug={pastingSlug}
					showShortcutNumbers={showShortcutNumbers}
				/>
			)}

			<p className="px-4 pb-1 text-right text-[10px] text-muted-foreground">Powered by KLIPY</p>
		</>
	);
}
