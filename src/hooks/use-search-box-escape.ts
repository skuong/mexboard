import { useHotkey } from '@tanstack/react-hotkeys';
import type { RefObject } from 'react';

type SearchBoxEscapeOptions = {
	searchInputRef: RefObject<HTMLInputElement | null>;
	hasText: boolean;
	clearSearch: () => void;
};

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
