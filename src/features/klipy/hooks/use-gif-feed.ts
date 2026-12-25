import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { commands, type GifPage } from '@/bindings';
import { isKlipyError } from '@/features/klipy/utils/gif-error-message';
import { nextGifPage, uniqueBySlug } from '@/features/klipy/utils/gif-pages';

/**
 * Trending GIFs while `searchQuery` is empty, search results otherwise. A new
 * search keeps showing the last results until its own arrive.
 */
export function useGifFeed(searchQuery: string) {
	const query = searchQuery.trim();

	const feed = useInfiniteQuery({
		queryKey: ['klipy-gifs', query],
		queryFn: async ({ pageParam }): Promise<GifPage> => {
			const result = query
				? await commands.searchGifs(query, pageParam)
				: await commands.getTrendingGifs(pageParam);
			if (result.status === 'error') throw result.error;
			return result.data;
		},
		initialPageParam: 1,
		getNextPageParam: nextGifPage,
		placeholderData: keepPreviousData,
		// Trending doesn't change by the minute; don't refetch every page each time the window opens.
		staleTime: 5 * 60_000,
		refetchOnWindowFocus: false,
		// Drop a search's results soon after leaving it rather than keeping every search around.
		gcTime: 60_000,
		retry: (failureCount, error) =>
			failureCount < 2 && isKlipyError(error) && error.kind === 'network',
	});

	const gifs = useMemo(() => uniqueBySlug(feed.data?.pages ?? []), [feed.data]);
	const isShowingPreviousResults = feed.isPlaceholderData;

	return {
		gifs,
		isSearching: query.length > 0,
		isLoading: feed.isLoading,
		isShowingPreviousResults,
		error: feed.error,
		// The previous search's pages aren't this search's to continue.
		hasNextPage: feed.hasNextPage && !isShowingPreviousResults,
		isFetchingNextPage: feed.isFetchingNextPage,
		fetchNextPage: feed.fetchNextPage,
	};
}
