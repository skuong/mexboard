import { useDebouncer } from '@tanstack/react-pacer';
import { useCallback, useState } from 'react';

type DebouncedSearchOptions = {
	/** Runs the search a short pause after the last keystroke. */
	setSearchQuery: (query: string) => void;
	waitMs: number;
	initialQuery?: string;
};

/**
 * The text of a search box that searches after a short pause. Clearing it
 * also drops a search still waiting on the pause, so old text can't come back.
 */
export function useDebouncedSearch({
	setSearchQuery,
	waitMs,
	initialQuery = '',
}: DebouncedSearchOptions) {
	const [typedQuery, setTypedQuery] = useState(initialQuery);
	const searchQueryDebouncer = useDebouncer(setSearchQuery, { wait: waitMs });

	const changeQuery = (query: string) => {
		setTypedQuery(query);
		searchQueryDebouncer.maybeExecute(query);
	};

	const clearSearch = useCallback(() => {
		searchQueryDebouncer.cancel();
		setTypedQuery('');
		setSearchQuery('');
	}, [searchQueryDebouncer, setSearchQuery]);

	return { typedQuery, changeQuery, clearSearch };
}
