import { useInfiniteQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { commands, type GifPage } from '@/bindings';
import { isKlipyError } from '@/features/klipy/utils/gif-error-message';
import { nextGifPage, uniqueBySlug } from '@/features/klipy/utils/gif-pages';

/** Trending GIFs while `searchQuery` is empty, search results otherwise. */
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
		// Trending doesn't change by the minute; don't refetch every page each time the window opens.
		staleTime: 5 * 60_000,
		refetchOnWindowFocus: false,
		// Drop a search's results soon after leaving it rather than keeping every search around.
		gcTime: 60_000,
		retry: (failureCount, error) =>
			failureCount < 2 && isKlipyError(error) && error.kind === 'network',
	});

	const gifs = useMemo(() => uniqueBySlug(feed.data?.pages ?? []), [feed.data]);

	return {
		gifs,
		isSearching: query.length > 0,
		isLoading: feed.isLoading,
		error: feed.error,
		hasNextPage: feed.hasNextPage,
		isFetchingNextPage: feed.isFetchingNextPage,
		fetchNextPage: feed.fetchNextPage,
	};
}
