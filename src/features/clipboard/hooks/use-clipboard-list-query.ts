import { useClipboards } from '@/features/clipboard/hooks/use-clipboards';
import { useClipboardSearchQueryStore } from '@/features/clipboard/stores/clipboard-search-query-store';
import { useClipboardPerPageLimitStore } from '@/features/clipboard/stores/use-clipboard-per-page-limit-store';
import { normalizeSearchQuery } from '@/features/clipboard/utils/normalize-search-query';

/**
 * The query behind the clipboard list: the whole history, or the search
 * results while the search box has text. Every part of the list calls this,
 * so they all share one cached query.
 */
export function useClipboardListQuery() {
	const perPageLimit = useClipboardPerPageLimitStore((state) => state.perPageLimit);
	const searchQuery = useClipboardSearchQueryStore((state) =>
		normalizeSearchQuery(state.searchQuery),
	);

	const query = useClipboards(perPageLimit, searchQuery);

	return { ...query, searchQuery, isSearching: searchQuery.length > 0 };
}
