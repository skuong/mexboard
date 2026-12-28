import { type InfiniteData, keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import type { ClipboardsResponse } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import {
	type ClipboardListFilter,
	fetchClipboardPage,
} from '@/features/clipboard/utils/fetch-clipboard-page';

export function useClipboards(limit: number, { searchQuery, isPinnedOnly }: ClipboardListFilter) {
	return useInfiniteQuery<
		ClipboardsResponse,
		Error,
		InfiniteData<ClipboardsResponse, number>,
		readonly unknown[],
		number
	>({
		queryKey: [QUERY_KEY.CLIPBOARDS, limit, { searchQuery, isPinnedOnly }],
		initialPageParam: 0,
		refetchOnWindowFocus: false,
		// The error message uses this query too: retrying as it appears would replace it with
		// placeholders, then show it again, without end.
		retryOnMount: false,
		placeholderData: keepPreviousData,
		getNextPageParam: (lastPage, allPages) => {
			return allPages.length * limit < lastPage.total ? allPages.length : undefined;
		},
		queryFn: ({ pageParam }) =>
			fetchClipboardPage({ limit, offset: pageParam * limit, searchQuery, isPinnedOnly }),
		enabled: !!limit,
	});
}
