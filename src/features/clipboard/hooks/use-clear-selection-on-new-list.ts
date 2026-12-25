import { useEffect } from 'react';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import type { ClipboardListFilter } from '@/features/clipboard/utils/fetch-clipboard-page';
import { useIsWindowFocused } from '@/hooks/use-is-window-focused';

/**
 * Drops the selection when the search or the pinned filter changes or the
 * window hides, so the arrow keys start again from the top of the list the
 * user now sees.
 */
export function useClearSelectionOnNewList({ searchQuery, isPinnedOnly }: ClipboardListFilter) {
	const clearSelection = useSelectedClipboardItemStore((state) => state.clearSelection);
	const isWindowFocused = useIsWindowFocused();

	// biome-ignore lint/correctness/useExhaustiveDependencies: a changed filter is the trigger
	useEffect(() => {
		clearSelection();
	}, [searchQuery, isPinnedOnly, clearSelection]);

	useEffect(() => {
		if (!isWindowFocused) clearSelection();
	}, [isWindowFocused, clearSelection]);
}
