import { useDebouncer } from '@tanstack/react-pacer';
import { type ComponentProps, useCallback, useRef } from 'react';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { PinnedFilterToggle } from '@/features/clipboard/components/pinned-filter-toggle';
import { useClearSearchWhenWindowHides } from '@/features/clipboard/hooks/use-clear-search-when-window-hides';
import { useClipboardSearchKeys } from '@/features/clipboard/hooks/use-clipboard-search-keys';
import { useClipboardSearchQueryStore } from '@/features/clipboard/stores/clipboard-search-query-store';
import { usePinnedFilterStore } from '@/features/clipboard/stores/pinned-filter-store';
import { useFocusSearchShortcut } from '@/features/hotkey/hooks/use-focus-search-shortcut';
import { cn } from '@/utils/cn';

const SEARCH_DELAY_MS = 150;

export function ClipboardSearchBox({ className }: ComponentProps<'div'>) {
	const searchInputRef = useRef<HTMLInputElement>(null);
	useFocusSearchShortcut(searchInputRef);

	const { typedQuery, setTypedQuery, setSearchQuery, clearSearch } = useClipboardSearchQueryStore();
	const searchQueryDebouncer = useDebouncer(setSearchQuery, { wait: SEARCH_DELAY_MS });

	const changeQuery = (query: string) => {
		setTypedQuery(query);
		searchQueryDebouncer.maybeExecute(query);
	};

	// Drop a search still waiting on the delay, so it can't bring old text back.
	const clearSearchNow = useCallback(() => {
		searchQueryDebouncer.cancel();
		clearSearch();
	}, [searchQueryDebouncer, clearSearch]);
	const setPinnedOnly = usePinnedFilterStore((state) => state.setPinnedOnly);
	const showWholeHistory = useCallback(() => {
		clearSearchNow();
		setPinnedOnly(false);
	}, [clearSearchNow, setPinnedOnly]);
	useClearSearchWhenWindowHides(showWholeHistory);

	useClipboardSearchKeys({ searchInputRef, typedQuery, clearSearch: clearSearchNow });

	return (
		<div className={cn('relative size-full', className)}>
			<InputGroup className="border-none ring-2 ring-muted">
				<InputGroupInput
					ref={searchInputRef}
					type="search"
					placeholder="Search clipboard…"
					aria-label="Search clipboard history"
					value={typedQuery}
					onChange={(event) => changeQuery(event.target.value)}
					data-clipboard-search=""
				/>

				<InputGroupAddon align="inline-end">
					<PinnedFilterToggle />
				</InputGroupAddon>
			</InputGroup>
		</div>
	);
}
