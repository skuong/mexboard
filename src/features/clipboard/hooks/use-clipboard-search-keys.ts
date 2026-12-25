import { useHotkeys } from '@tanstack/react-hotkeys';
import type { RefObject } from 'react';
import { usePastePickedClips } from '@/features/clip-picking/hooks/use-paste-picked-clips';
import { toggleCurrentPick } from '@/features/clip-picking/lib/pick-clips';
import { isPickingClips } from '@/features/clip-picking/stores/picked-clips-store';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import { pasteSelectedOrFirstClip } from '@/features/clipboard/utils/paste-selected-or-first-clip';
import { pasteTopSearchMatch } from '@/features/clipboard/utils/paste-top-search-match';
import { useSearchBoxEscape } from '@/hooks/use-search-box-escape';

type ClipboardSearchKeysOptions = {
	searchInputRef: RefObject<HTMLInputElement | null>;
	typedQuery: string;
	clearSearch: () => void;
};

/**
 * Keys pressed in the clipboard search box: Up and Down move the list's
 * selection, Enter pastes, Shift+Enter picks a clip, and Escape clears the text or, on an empty box,
 * leaves it so the list's own keys work. Nothing fires while an input method
 * is composing.
 */
export function useClipboardSearchKeys({
	searchInputRef,
	typedQuery,
	clearSearch,
}: ClipboardSearchKeysOptions) {
	const stepSelection = useSelectedClipboardItemStore((state) => state.stepSelection);

	const pastePickedClips = usePastePickedClips();

	const pasteFromSearch = () => {
		const hasSelection = useSelectedClipboardItemStore.getState().selectedId !== null;
		if (isPickingClips()) pastePickedClips();
		else if (typedQuery && !hasSelection) void pasteTopSearchMatch(typedQuery);
		else pasteSelectedOrFirstClip();
	};

	useHotkeys(
		[
			{ hotkey: 'ArrowDown', callback: () => stepSelection('next') },
			{ hotkey: 'ArrowUp', callback: () => stepSelection('previous') },
			{ hotkey: 'Enter', callback: pasteFromSearch },
			{ hotkey: 'Shift+Enter', callback: toggleCurrentPick },
		],
		{ target: searchInputRef },
	);
	useSearchBoxEscape({ searchInputRef, hasText: typedQuery !== '', clearSearch });
}
