import { useHotkey } from '@tanstack/react-hotkeys';
import { Search } from 'lucide-react';
import { type ComponentProps, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';
import { useGifSearchQueryStore } from '@/features/klipy/stores/gif-search-query-store';
import { useDebouncedSearch } from '@/hooks/use-debounced-search';
import { useSearchBoxEscape } from '@/hooks/use-search-box-escape';
import { cn } from '@/utils/cn';

const SEARCH_DELAY_MS = 300;

export function GifSearchBox({ className }: ComponentProps<'div'>) {
	const searchInputRef = useRef<HTMLInputElement>(null);
	const setSearchQuery = useGifSearchQueryStore((state) => state.setSearchQuery);
	const { hotkeys } = useHotkeysConfig();

	const { typedQuery, changeQuery, clearSearch } = useDebouncedSearch({
		setSearchQuery,
		waitMs: SEARCH_DELAY_MS,
		// The tab unmounts when you switch away; show the last search when it comes back.
		initialQuery: useGifSearchQueryStore.getState().searchQuery,
	});

	useHotkey(hotkeys.search, () => searchInputRef.current?.focus(), { ignoreInputs: true });
	useSearchBoxEscape({ searchInputRef, hasText: typedQuery !== '', clearSearch });

	return (
		<div className={cn('relative size-full', className)}>
			<Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />

			<Input
				ref={searchInputRef}
				type="search"
				placeholder="Search KLIPY…"
				aria-label="Search KLIPY"
				value={typedQuery}
				onChange={(event) => changeQuery(event.target.value)}
				className="pl-8 h-10 border-none ring-2 ring-muted"
			/>
		</div>
	);
}
