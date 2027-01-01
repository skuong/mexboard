import { useDebouncer } from '@tanstack/react-pacer';
import { useCallback, useState } from 'react';

type DebouncedSearchOptions = {
	setSearchQuery: (query: string) => void;
	waitMs: number;
	initialQuery?: string;
};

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
