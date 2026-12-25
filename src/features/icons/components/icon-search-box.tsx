import { useFormatForDisplay } from '@tanstack/react-hotkeys';
import { Search } from 'lucide-react';
import { type ComponentProps, useEffect, useRef } from 'react';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { Kbd } from '@/components/ui/kbd';
import { useFocusSearchShortcut } from '@/features/hotkey/hooks/use-focus-search-shortcut';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';
import { useIconSearchQueryStore } from '@/features/icons/stores/icon-search-query-store';
import { useDebouncedSearch } from '@/hooks/use-debounced-search';
import { useSearchBoxEscape } from '@/hooks/use-search-box-escape';
import { cn } from '@/utils/cn';

const SEARCH_DELAY_MS = 150;

export function IconSearchBox({ className }: ComponentProps<'div'>) {
	const searchInputRef = useRef<HTMLInputElement>(null);
	const setSearchQuery = useIconSearchQueryStore((state) => state.setSearchQuery);
	const { hotkeys } = useHotkeysConfig();
	const formatForDisplay = useFormatForDisplay();

	const { typedQuery, changeQuery, clearSearch } = useDebouncedSearch({
		setSearchQuery,
		waitMs: SEARCH_DELAY_MS,
	});

	useFocusSearchShortcut(searchInputRef);
	useSearchBoxEscape({ searchInputRef, hasText: typedQuery !== '', clearSearch });

	// The box starts empty each time the tab opens, so the results should too.
	useEffect(() => () => setSearchQuery(''), [setSearchQuery]);

	return (
		<div className={cn('relative size-full', className)}>
			<InputGroup className="border-none ring-2 ring-muted">
				<InputGroupAddon>
					<Search />
				</InputGroupAddon>
				<InputGroupInput
					className="peer"
					ref={searchInputRef}
					type="search"
					placeholder="Search icons…"
					aria-label="Search icons"
					value={typedQuery}
					onChange={(event) => changeQuery(event.target.value)}
				/>
				<InputGroupAddon align="inline-end" className="peer-[:not(:placeholder-shown)]:hidden">
					<Kbd>{formatForDisplay(hotkeys.search)}</Kbd>
				</InputGroupAddon>
			</InputGroup>
		</div>
	);
}
