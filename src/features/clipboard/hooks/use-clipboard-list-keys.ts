import { useHotkeys } from '@tanstack/react-hotkeys';
import type { RefObject } from 'react';
import { useIsClipboardListActive } from '@/features/clipboard/hooks/use-is-clipboard-list-active';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import { pasteSelectedOrFirstClip } from '@/features/clipboard/utils/paste-selected-or-first-clip';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';

/**
 * While the clipboard list shows: the arrow keys and the select-next and
 * select-previous shortcuts (J and K by default) move the selection, and
 * Enter pastes the selected clip, or the top clip when none is selected.
 * Typing in a field keeps these keys; the search box handles its own.
 */
export function useClipboardListKeys(listRef: RefObject<HTMLElement | null>) {
	const { hotkeys } = useHotkeysConfig();
	const isListActive = useIsClipboardListActive(listRef);
	const stepSelection = useSelectedClipboardItemStore((state) => state.stepSelection);

	useHotkeys(
		[
			{
				hotkey: { default: hotkeys.selectNextClip, alternates: ['ArrowDown'] },
				callback: () => stepSelection('next'),
			},
			{
				hotkey: { default: hotkeys.selectPreviousClip, alternates: ['ArrowUp'] },
				callback: () => stepSelection('previous'),
			},
			{ hotkey: 'Enter', callback: pasteSelectedOrFirstClip },
		],
		{ enabled: isListActive },
	);
}
