import { useEffect } from 'react';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import { useIsWindowFocused } from '@/hooks/use-is-window-focused';

/**
 * Drops the selection when the search changes or the window hides, so the
 * arrow keys start again from the top of the list the user now sees.
 */
export function useClearSelectionOnNewList(searchQuery: string) {
	const clearSelection = useSelectedClipboardItemStore((state) => state.clearSelection);
	const isWindowFocused = useIsWindowFocused();

	// biome-ignore lint/correctness/useExhaustiveDependencies: a new search query is the trigger
	useEffect(() => {
		clearSelection();
	}, [searchQuery, clearSelection]);

	useEffect(() => {
		if (!isWindowFocused) clearSelection();
	}, [isWindowFocused, clearSelection]);
}
