import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useShortcutViewStore } from '../settings/shortcut-view-store';
import { CommandList } from './command-list';
import { HoldToBorrowRow } from './hold-to-borrow-row';
import { KeyMapExplorer } from './key-map-explorer';
import { PresetPicker } from './preset-picker';
import { SearchBar } from './search-bar';
import { useKeySearch } from './use-key-search';

/** The wide screen for changing keys, over the Draw window. */
export function ChangeKeysDialog() {
	const open = useShortcutViewStore((state) => state.changeKeysOpen);
	const setOpen = useShortcutViewStore((state) => state.setChangeKeysOpen);

	return (
		<Dialog
			open={open}
			onOpenChange={(isOpen, { event }) => {
				// A key being recorded takes Escape for itself, to cancel.
				if (!event.defaultPrevented) setOpen(isOpen);
			}}
		>
			<DialogContent className="flex h-[min(56rem,calc(100vh-3rem))] max-w-5xl flex-col bg-background p-0">
				<ChangeKeys />
			</DialogContent>
		</Dialog>
	);
}

function ChangeKeys() {
	const search = useKeySearch();
	return (
		<>
			<header className="flex items-center justify-between border-b px-5 py-3">
				<DialogTitle>Drawing and presenting keys</DialogTitle>
				<DialogClose render={<Button variant="ghost" size="icon-sm" aria-label="Close" />}>
					<X />
				</DialogClose>
			</header>
			<div className="@container flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-6">
				<PresetPicker />
				<KeyMapExplorer search={search} />
				<HoldToBorrowRow />
				<SearchBar search={search} />
				<CommandList groups={search.groups} />
			</div>
		</>
	);
}
