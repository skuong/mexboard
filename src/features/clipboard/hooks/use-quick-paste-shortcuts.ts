import { type HotkeyChord, useHotkeys } from '@tanstack/react-hotkeys';
import type { RefObject } from 'react';
import { commands } from '@/bindings';
import { togglePick } from '@/features/clip-picking/lib/pick-clips';
import { isPickingClips } from '@/features/clip-picking/stores/picked-clips-store';
import { useIsClipboardListActive } from '@/features/clipboard/hooks/use-is-clipboard-list-active';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';

/** How many of the top clips have a quick paste shortcut: Ctrl+1 to Ctrl+9. */
export const QUICK_PASTE_COUNT = 9;

/** The shortcut that pastes the clip at `position` (1 is the top clip). Cmd on macOS. */
export function quickPasteHotkey(position: number): HotkeyChord {
	return `Mod+${position}` as HotkeyChord;
}

const QUICK_PASTE_POSITIONS = Array.from({ length: QUICK_PASTE_COUNT }, (_, index) => index + 1);

function pasteOrPickClipAt(position: number) {
	const id = useSelectedClipboardItemStore.getState().listedIds[position - 1];
	if (id === undefined) return;
	if (isPickingClips()) togglePick(id);
	else void commands.pasteClipboardToOtherApp(id);
}

/**
 * Ctrl+1 to Ctrl+9 paste the first to ninth clip in the list, also while
 * typing a search. While clips are being picked, they pick that clip instead.
 */
export function useQuickPasteShortcuts(listRef: RefObject<HTMLElement | null>) {
	const isListActive = useIsClipboardListActive(listRef);

	useHotkeys(
		QUICK_PASTE_POSITIONS.map((position) => ({
			hotkey: quickPasteHotkey(position),
			callback: () => pasteOrPickClipAt(position),
		})),
		{ enabled: isListActive },
	);
}
