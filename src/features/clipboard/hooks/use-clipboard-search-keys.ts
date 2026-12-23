import { useHotkeys } from '@tanstack/react-hotkeys';
import type { RefObject } from 'react';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import { pasteSelectedOrFirstClip } from '@/features/clipboard/utils/paste-selected-or-first-clip';
import { pasteTopSearchMatch } from '@/features/clipboard/utils/paste-top-search-match';

type ClipboardSearchKeysOptions = {
	searchInputRef: RefObject<HTMLInputElement | null>;
	typedQuery: string;
	clearSearch: () => void;
};

/**
 * Keys pressed in the clipboard search box: Up and Down move the list's
 * selection, Enter pastes, and Escape clears the text or, on an empty box,
 * leaves it so the list's own keys work. Nothing fires while an input method
 * is composing.
 */
export function useClipboardSearchKeys({
	searchInputRef,
	typedQuery,
	clearSearch,
}: ClipboardSearchKeysOptions) {
	const stepSelection = useSelectedClipboardItemStore((state) => state.stepSelection);

	const pasteFromSearch = () => {
		const hasSelection = useSelectedClipboardItemStore.getState().selectedId !== null;
		if (typedQuery && !hasSelection) void pasteTopSearchMatch(typedQuery);
		else pasteSelectedOrFirstClip();
	};

	const clearOrLeaveSearch = () => {
		if (typedQuery) clearSearch();
		else searchInputRef.current?.blur();
	};

	useHotkeys(
		[
			{ hotkey: 'ArrowDown', callback: () => stepSelection('next') },
			{ hotkey: 'ArrowUp', callback: () => stepSelection('previous') },
			{ hotkey: 'Enter', callback: pasteFromSearch },
			{ hotkey: 'Escape', callback: clearOrLeaveSearch },
		],
		{ target: searchInputRef },
	);
}
