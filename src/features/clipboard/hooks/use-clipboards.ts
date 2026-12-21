import { type InfiniteData, keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import type { ClipboardsResponse } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import { fetchClipboardPage } from '@/features/clipboard/utils/fetch-clipboard-page';

/**
 * Pages of the clipboard history, `limit` items at a time. With a non-empty
 * `searchQuery` (already normalized), only the items that match it.
 */
export function useClipboards(limit: number, searchQuery: string) {
	return useInfiniteQuery<
		ClipboardsResponse,
		string,
		InfiniteData<ClipboardsResponse, number>,
		string[],
		number
	>({
		queryKey: [QUERY_KEY.CLIPBOARDS, limit.toString(), searchQuery],
		initialPageParam: 0,
		// Reloaded on change instead; see useRefreshHistoryOnChange.
		refetchOnWindowFocus: false,
		// Keep the previous results on screen while the next search runs.
		placeholderData: keepPreviousData,
		getNextPageParam: (lastPage, allPages) => {
			return allPages.length * limit < lastPage.total ? allPages.length : undefined;
		},
		queryFn: ({ pageParam }) =>
			fetchClipboardPage({ limit, offset: pageParam * limit, searchQuery }),
		enabled: !!limit,
	});
}
