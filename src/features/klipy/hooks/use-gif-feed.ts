import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { commands, type GifPage } from '@/bindings';
import { isKlipyError } from '@/features/klipy/utils/gif-error-message';
import { nextGifPage, uniqueBySlug } from '@/features/klipy/utils/gif-pages';

const TRENDING_STAYS_FRESH_MS = 5 * 60_000;
const LEFT_SEARCH_STAYS_CACHED_MS = 60_000;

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
		staleTime: TRENDING_STAYS_FRESH_MS,
		refetchOnWindowFocus: false,
		gcTime: LEFT_SEARCH_STAYS_CACHED_MS,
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
		hasNextPage: feed.hasNextPage && !isShowingPreviousResults,
		isFetchingNextPage: feed.isFetchingNextPage,
		fetchNextPage: feed.fetchNextPage,
	};
}
