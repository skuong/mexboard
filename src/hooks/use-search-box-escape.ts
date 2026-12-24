import { useHotkey } from '@tanstack/react-hotkeys';
import type { RefObject } from 'react';

type SearchBoxEscapeOptions = {
	searchInputRef: RefObject<HTMLInputElement | null>;
	hasText: boolean;
	clearSearch: () => void;
};

/**
 * Escape in a search box clears its text. On an empty box it leaves the box,
 * so the tab's own keys work again.
 */
export function useSearchBoxEscape({
	searchInputRef,
	hasText,
	clearSearch,
}: SearchBoxEscapeOptions) {
	const clearOrLeaveSearch = () => {
		if (hasText) clearSearch();
		else searchInputRef.current?.blur();
	};

	useHotkey('Escape', clearOrLeaveSearch, { target: searchInputRef });
}
