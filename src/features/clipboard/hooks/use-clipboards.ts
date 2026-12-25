import { type InfiniteData, keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import type { ClipboardsResponse } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import {
	type ClipboardListFilter,
	fetchClipboardPage,
} from '@/features/clipboard/utils/fetch-clipboard-page';

/** Pages of the clips that pass the filter, `limit` clips at a time. */
export function useClipboards(limit: number, { searchQuery, isPinnedOnly }: ClipboardListFilter) {
	return useInfiniteQuery<
		ClipboardsResponse,
		string,
		InfiniteData<ClipboardsResponse, number>,
		readonly unknown[],
		number
	>({
		queryKey: [QUERY_KEY.CLIPBOARDS, limit, { searchQuery, isPinnedOnly }],
		initialPageParam: 0,
		refetchOnWindowFocus: false,
		// Keep the previous results on screen while the next search runs.
		placeholderData: keepPreviousData,
		getNextPageParam: (lastPage, allPages) => {
			return allPages.length * limit < lastPage.total ? allPages.length : undefined;
		},
		queryFn: ({ pageParam }) =>
			fetchClipboardPage({ limit, offset: pageParam * limit, searchQuery, isPinnedOnly }),
		enabled: !!limit,
	});
}
