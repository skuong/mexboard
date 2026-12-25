import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSettingsViewStore } from '@/features/preferences/stores/settings-view-store';
import { useHeldKeys } from '../keys/use-held-keys';
import { CommandList } from './command-list';
import { HoldToBorrowRow } from './hold-to-borrow-row';
import { PresetPicker } from './preset-picker';
import { SearchBar } from './search-bar';
import { useKeySearch } from './use-key-search';

/** The same keys in Mexboard's own narrow window, a page inside Settings > Shortcuts. */
export function DrawingKeysPage() {
	const openShortcutsPage = useSettingsViewStore((state) => state.openShortcutsPage);
	const search = useKeySearch();
	// Follows Space, so that a key pressed while it is held can be recorded.
	useHeldKeys();

	return (
		<>
			<div className="-mb-2 flex items-center gap-1">
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label="Back to Shortcuts"
					className="cursor-pointer text-muted-foreground"
					onClick={() => openShortcutsPage('overview')}
				>
					<ChevronLeft className="size-5" />
				</Button>
				<h2 className="text-sm font-semibold">Drawing and presenting</h2>
			</div>
			<PresetPicker />
			<HoldToBorrowRow />
			<SearchBar search={search} />
			<CommandList groups={search.groups} />
		</>
	);
}
