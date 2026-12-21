import { useFormatForDisplay, useHotkey } from '@tanstack/react-hotkeys';
import { useDebouncedCallback } from '@tanstack/react-pacer';
import { Search } from 'lucide-react';
import { type ComponentProps, useEffect, useRef } from 'react';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';
import { useIconSearchQueryStore } from '@/features/icons/stores/icon-search-query-store';
import { cn } from '@/utils/cn';

export function IconSearchBox({ className }: ComponentProps<'div'>) {
	const searchInputRef = useRef<HTMLInputElement>(null);
	const setSearchQuery = useIconSearchQueryStore((state) => state.setSearchQuery);
	const { hotkeys } = useHotkeysConfig();
	const formatForDisplay = useFormatForDisplay();

	const debouncedSetSearchQuery = useDebouncedCallback(setSearchQuery, {
		wait: 150,
	});

	useHotkey(hotkeys.search, () => searchInputRef.current?.focus(), {
		ignoreInputs: true,
	});

	// The box starts empty each time the tab opens, so the results should too.
	useEffect(() => () => setSearchQuery(''), [setSearchQuery]);

	return (
		<div className={cn('relative size-full', className)}>
			<InputGroup className="h-9 border-none bg-muted/50 ring-1 ring-border">
				<InputGroupAddon>
					<Search />
				</InputGroupAddon>
				<InputGroupInput
					className="peer"
					ref={searchInputRef}
					type="search"
					placeholder="Search icons…"
					aria-label="Search icons"
					onChange={(event) => debouncedSetSearchQuery(event.target.value)}
				/>
				<InputGroupAddon align="inline-end" className="peer-[:not(:placeholder-shown)]:hidden">
					<kbd data-slot="kbd" className="font-mono text-[10px]">
						{formatForDisplay(hotkeys.search)}
					</kbd>
				</InputGroupAddon>
			</InputGroup>
		</div>
	);
}
