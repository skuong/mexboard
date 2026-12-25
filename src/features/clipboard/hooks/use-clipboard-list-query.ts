import { useClipboards } from '@/features/clipboard/hooks/use-clipboards';
import { useClipboardSearchQueryStore } from '@/features/clipboard/stores/clipboard-search-query-store';
import { usePinnedFilterStore } from '@/features/clipboard/stores/pinned-filter-store';
import { useClipboardPerPageLimitStore } from '@/features/clipboard/stores/use-clipboard-per-page-limit-store';
import { normalizeSearchQuery } from '@/features/clipboard/utils/normalize-search-query';

/**
 * The query behind the clipboard list: the whole history, narrowed to the
 * pinned clips while that filter is on and to the matches while the search
 * box has text. Every part of the list calls this, so they all share one
 * cached query.
 */
export function useClipboardListQuery() {
	const perPageLimit = useClipboardPerPageLimitStore((state) => state.perPageLimit);
	const isPinnedOnly = usePinnedFilterStore((state) => state.isPinnedOnly);
	const searchQuery = useClipboardSearchQueryStore((state) =>
		normalizeSearchQuery(state.searchQuery),
	);

	const query = useClipboards(perPageLimit, { searchQuery, isPinnedOnly });

	return { ...query, searchQuery, isSearching: searchQuery.length > 0, isPinnedOnly };
}
