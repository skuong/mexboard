import { Search } from 'lucide-react';
import { useRef } from 'react';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { useFocusSearchShortcut } from '@/features/hotkey/hooks/use-focus-search-shortcut';
import { useSearchBoxEscape } from '@/hooks/use-search-box-escape';

type DrawingSearchBoxProps = {
	searchQuery: string;
	onSearchQueryChange: (query: string) => void;
};

export function DrawingSearchBox({ searchQuery, onSearchQueryChange }: DrawingSearchBoxProps) {
	const searchInputRef = useRef<HTMLInputElement>(null);
	useFocusSearchShortcut(searchInputRef);
	useSearchBoxEscape({
		searchInputRef,
		hasText: searchQuery !== '',
		clearSearch: () => onSearchQueryChange(''),
	});

	return (
		<InputGroup className="border-none ring-2 ring-muted">
			<InputGroupAddon>
				<Search className="size-4" />
			</InputGroupAddon>
			<InputGroupInput
				ref={searchInputRef}
				type="search"
				value={searchQuery}
				onChange={(event) => onSearchQueryChange(event.target.value)}
				placeholder="Search drawings…"
				aria-label="Search drawings"
			/>
		</InputGroup>
	);
}
