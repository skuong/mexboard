import { useHotkey } from '@tanstack/react-hotkeys';
import { useDebouncer } from '@tanstack/react-pacer';
import { type ComponentProps, type KeyboardEvent, useCallback, useRef } from 'react';
import { commands } from '@/bindings';
import { ClipboardFilterMenu } from '@/components/clipboard-filter-menu';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { useClearSearchWhenWindowHides } from '@/features/clipboard/hooks/use-clear-search-when-window-hides';
import { useClipboardSearchQueryStore } from '@/features/clipboard/stores/clipboard-search-query-store';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import { pasteTopSearchMatch } from '@/features/clipboard/utils/paste-top-search-match';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';
import { cn } from '@/utils/cn';

const SEARCH_DELAY_MS = 150;

export function ClipboardSearchBox({ className }: ComponentProps<'div'>) {
	const searchInputRef = useRef<HTMLInputElement>(null);
	const { hotkeys } = useHotkeysConfig();
	useHotkey(hotkeys.search, () => searchInputRef.current?.focus(), { ignoreInputs: true });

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
	useClearSearchWhenWindowHides(clearSearchNow);

	const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		// While an input method is composing (e.g. a Khmer or Japanese keyboard),
		// Enter and Escape belong to the input method, not to the search.
		if (event.nativeEvent.isComposing) return;
		if (event.key === 'Enter') {
			event.preventDefault();
			const { selectedId } = useSelectedClipboardItemStore.getState();
			if (selectedId === null) pasteTopSearchMatch(typedQuery);
			else void commands.pasteClipboardToOtherApp(selectedId);
		}
		if (event.key === 'Escape' && typedQuery) {
			event.preventDefault();
			clearSearchNow();
		}
	};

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
					onKeyDown={handleKeyDown}
					data-clipboard-search=""
				/>

				<InputGroupAddon align="inline-end">
					<ClipboardFilterMenu />
				</InputGroupAddon>
			</InputGroup>
		</div>
	);
}
